#!/usr/bin/env python3
"""จัดการรหัสเข้าแอปรายคน เจ้าของแอปเท่านั้นที่ใช้ได้ เพราะทุกคำสั่งต้องใช้รหัสเจ้าของ

  EIT_OWNER=รหัสเจ้าของ python3 tools/access.py list
  EIT_OWNER=...        python3 tools/access.py add "ชื่อ" --apps meter,solar   (ไม่ใส่ --apps = ทุกแอป)
  EIT_OWNER=...        python3 tools/access.py remove "ชื่อ"
  EIT_OWNER=... EIT_OLD=รหัสเดิมของแอป python3 tools/access.py init solar

ห้ามเขียนรหัสลงไฟล์ใดใน repo นี้ รายชื่อและรหัสของแต่ละคนอยู่ใน tools/people.bin ซึ่งเข้ารหัสด้วยรหัสเจ้าของ
book.bin = salt 16 + iv 12 + 'EIT2' + จำนวนซอง 1 + ซองละ 60 (iv 12 + AES-GCM(กุญแจเนื้อหา)) + AES-GCM(gzip เนื้อหา)
ทุกครั้งที่เพิ่มหรือปิดสิทธิ์ กุญแจเนื้อหาเปลี่ยนใหม่ คนที่ถูกปิดเปิดไฟล์ใหม่ไม่ได้ และแอปในเครื่องนั้นล็อกเมื่อต่อเน็ต
"""
import argparse,base64,getpass,hashlib,json,os,re,secrets,sys
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.exceptions import InvalidTag
ROOT=os.environ.get('EIT_ROOT') or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
APPS={'eit':'','me':'me-calc/','meter':'meter/','solar':'solar/','math':'math/','daily':'daily/'}
P=lambda *a:os.path.join(ROOT,*a)
norm=lambda c:re.sub('[^a-z0-9]','',c.lower())
kdf=lambda c,s:hashlib.pbkdf2_hmac('sha256',norm(c).encode(),s,600000)
def read(p):
    with open(p,'rb') as f:return f.read()
def write(p,b):
    with open(p+'.tmp','wb') as f:f.write(b)
    os.replace(p+'.tmp',p)
def new_code():
    A='abcdefghjkmnpqrstuvwxyz23456789';return '-'.join(''.join(secrets.choice(A) for _ in range(4)) for _ in range(3))
def split(b):
    if b[28:32]!=b'EIT2':return None
    n=b[32];return[b[33+i*60:93+i*60] for i in range(n)],b[33+n*60:]
def content(b,key):
    s=split(b)
    if s is None:return AESGCM(key).decrypt(b[16:28],b[28:],None)
    for e in s[0]:
        try:ck=AESGCM(key).decrypt(e[:12],e[12:],None)
        except InvalidTag:continue
        return AESGCM(ck).decrypt(b[16:28],s[1],None) if s[1] else None  # daily มีเฉพาะซองกุญแจ ไม่มีเนื้อหา
    raise InvalidTag
def load_people(owner):
    p=P('tools/people.bin')
    if not os.path.exists(p):return{'people':[]}
    b=read(p)
    try:return json.loads(AESGCM(kdf(owner,b[:16])).decrypt(b[16:28],b[28:],None))
    except InvalidTag:sys.exit('รหัสเจ้าของไม่ถูกต้อง')
def save_people(owner,d):
    s,iv=os.urandom(16),os.urandom(12);write(P('tools/people.bin'),s+iv+AESGCM(kdf(owner,s)).encrypt(iv,json.dumps(d,ensure_ascii=False).encode(),None))
def seal(app,owner,people,old=None):
    d=APPS[app];b=read(P(d+'book.bin'));salt=b[:16]
    try:z=content(b,kdf(old or owner,salt))
    except InvalidTag:sys.exit(f'{app}: รหัสไม่ถูกต้อง ไม่มีไฟล์ใดเปลี่ยน')
    keys=[kdf(owner,salt)]+[kdf(x['code'],salt) for x in people if app in x['apps']]
    if len(keys)>250:sys.exit('เกิน 250 คนต่อแอป')
    ck,iv=os.urandom(32),os.urandom(12);env=[]
    for k in keys:
        i=os.urandom(12);env.append(i+AESGCM(k).encrypt(i,ck,None))
    secrets.SystemRandom().shuffle(env)
    ids=sorted(base64.b64encode(hashlib.sha256(k+b'\1').digest()).decode()[:16] for k in keys)
    return d,salt+iv+b'EIT2'+bytes([len(env)])+b''.join(env)+(b'' if z is None else AESGCM(ck).encrypt(iv,z,None)),ids
def commit(out):
    for d,b,ids in out:
        write(P(d+'book.bin'),b)
        v=json.loads(read(P(d+'version.json')));v['ids']=ids;write(P(d+'version.json'),json.dumps(v,ensure_ascii=False).encode())
        s=read(P(d+'sw.js')).decode();F=json.loads(re.search(r'F=(\{.*?\});',s)[1])
        for f in F:F[f]=hashlib.sha256(read(P(d+f))).hexdigest()
        s=re.sub(r"const V='([a-z0-9]+)-[^']*',F=\{.*?\};",lambda m:f"const V='{m[1]}-{hashlib.sha256(json.dumps(F).encode()).hexdigest()[:10]}',F="+json.dumps(F)+';',s,count=1)
        write(P(d+'sw.js'),s.encode())
def ready():return[a for a,d in APPS.items() if split(read(P(d+'book.bin')))]
def main():
    a=argparse.ArgumentParser(description='จัดการรหัสเข้าแอปรายคน');a.add_argument('cmd',choices=['list','add','remove','init']);a.add_argument('name',nargs='?');a.add_argument('--apps');o=a.parse_args()
    owner=os.environ.get('EIT_OWNER') or getpass.getpass('รหัสเจ้าของ: ')
    if len(norm(owner))<12:sys.exit('รหัสเจ้าของต้องยาวอย่างน้อย 12 ตัว ไฟล์แอปอยู่บนเว็บสาธารณะ รหัสสั้นถูกเดาได้')
    D=load_people(owner);L=D['people'];on=ready()
    if o.cmd=='list':
        print('เปิดระบบรายคนแล้ว:',', '.join(on) or 'ยังไม่มี')
        for x in L:print(f"- {x['name']} · {', '.join(x['apps'])} · รหัส {x['code']}")
        return
    if not o.name:sys.exit('ใส่ชื่อ')
    if o.cmd=='init':
        if o.name not in APPS:sys.exit('แอปมี '+', '.join(APPS))
        commit([seal(o.name,owner,L,os.environ.get('EIT_OLD'))]);save_people(owner,D);print(o.name,'พร้อมแล้ว');return
    if o.cmd=='add':
        if any(x['name']==o.name for x in L):sys.exit('มีชื่อนี้แล้ว')
        ap=o.apps.split(',') if o.apps else on
        if bad:=[x for x in ap if x not in on]:sys.exit('ยังไม่เปิดระบบรายคน: '+', '.join(bad))
        code=new_code();L.append({'name':o.name,'apps':ap,'code':code});t=ap
    else:
        x=next((x for x in L if x['name']==o.name),None)
        if not x:sys.exit('ไม่มีชื่อนี้')
        L.remove(x);t=x['apps'];code=None
    commit([seal(k,owner,L) for k in t]);save_people(owner,D)
    print(f'เพิ่ม {o.name} แล้ว รหัส {code} ใช้กับ {", ".join(t)}' if code else f'ปิดสิทธิ์ {o.name} แล้ว')
    print('มีผลเมื่อขึ้น branch main')
if __name__=='__main__':main()
