#!/usr/bin/env python3
"""Puts finished pictures into the shop's files: encodes them, gives them a new name by what is in them, and
writes that name wherever the old one stands. Can be run again with what comes later.
  PYTHONPATH=trial/py python3 putin.py [really]      without "really" it only says what it would do
"""
import sys,os,io,re,json,glob,hashlib,subprocess
import numpy as np, cv2
from PIL import Image
from concurrent.futures import ProcessPoolExecutor
S='S/'; R=S+'quick/'; J=R+'public/assets/j/'; M=S+'mend/'
REALLY='really' in sys.argv[1:]
DONE=M+'last/done.json'   # what has been put in: {old name: [new name, sha1 of the source]}
done=json.load(open(DONE)) if os.path.exists(DONE) else {}
sha=lambda b:hashlib.sha1(b).hexdigest()
stem=lambda f:re.sub(r'-[0-9a-f]{8}\.webp$','',f)
# ---- what there is, the later ones win
src={}
def take(folder,pick=None):
    for f in sorted(glob.glob(M+folder+'/*.png')):
        n=os.path.basename(f)[:-4]+'.webp'
        if pick is None or n in pick: src[n]=f
for folder in ('me/white','me/white2','me/white3','me/out1','a/out','b/out','try/w/out','last/more'): take(folder)
at=json.load(open(M+'try/new/at.json')) if os.path.exists(M+'try/new/at.json') else {}
index=json.load(open(R+'src/data/calm/index.json')); P={p['handle']:p for p in index['pieces']}
page=lambda p:J+'d/'+p['page']+'.json'
TRY={}                    # try-on cut-outs: {file name: where it lies, in centimetres}
back={v[0]:k for k,v in done.items()}      # new name -> old name
def lay_of(h):
    if h in P: return P[h]['her']['lay']['src'].split('/')[-1].split('#')[0]
    base,colour=h.rsplit('-',1)                     # another colour of a piece
    names=set(re.findall(rf'{h}-try-on-[0-9a-f]{{8}}\.webp',open(page(P[base])).read())); assert len(names)==1,(h,names); return names.pop()
for h,a in at.items():
    f=lay_of(h); f=back.get(f,f); src[f]=M+f'try/new/{h}.png'; TRY[f]=a
light={os.path.basename(f):f for f in glob.glob(S+'trial/q/light/*.webp')}
# ---- encoding
def alike(a,b):
    a=cv2.cvtColor(a,cv2.COLOR_RGB2GRAY).astype(np.float32); b=cv2.cvtColor(b,cv2.COLOR_RGB2GRAY).astype(np.float32); g=lambda x:cv2.GaussianBlur(x,(11,11),1.5)
    ma,mb=g(a),g(b); va=g(a*a)-ma*ma; vb=g(b*b)-mb*mb; c=g(a*b)-ma*mb; m=((2*ma*mb+6.5)*(2*c+58.5))/((ma*ma+mb*mb+6.5)*(va+vb+58.5)); return float(m.mean()),float(np.percentile(m,1))
def encode(job):
    old,path=job; was=J+old; most=os.path.getsize(light.get(old,was)) if os.path.exists(was) else 10**9
    im=Image.open(path); im.load()
    if im.mode not in('RGB','RGBA'): im=im.convert('RGBA' if 'A' in im.mode else 'RGB')
    if os.path.exists(was) and old not in TRY: assert Image.open(was).size==im.size,(old,Image.open(was).size,im.size)
    a=np.asarray(im.convert('RGB')); best=None
    for q in (90,86,82,78,74):
        t=io.BytesIO(); im.save(t,'WEBP',quality=q,method=6,alpha_quality=100 if old in TRY else 90,exact=False); d=t.getvalue()
        if old in TRY: best=(q,d,1,1); break       # a cut-out is small: as good as can be
        m,p=alike(a,np.asarray(Image.open(io.BytesIO(d)).convert('RGB')))
        if best and (m<.965 or p<.84): break
        best=(q,d,m,p)
        if len(d)<=most*1.03: break
    return old,path,best[0],best[1],best[2],best[3],most
if __name__=='__main__':
    for f in light:                                   # only lighter, otherwise as it was
        if f not in src and os.path.exists(J+f): src[f]=light[f]
    for f in glob.glob(M+'last/other/*.webp'): src.setdefault(os.path.basename(f),f)      # smaller
    todo=[(o,p) for o,p in src.items() if not(o in done and done[o][1]==sha(open(p,'rb').read()))]
    print(len(src),'pictures,',len(todo),'to put in')
    new={}
    plain=[(o,p) for o,p in todo if p.endswith('.webp')]; png=[(o,p) for o,p in todo if p.endswith('.png')]
    for o,p in plain: new[o]=(open(p,'rb').read(),p)
    was=now=0; low=[]
    with ProcessPoolExecutor(2) as ex:
        for o,p,q,d,m,l,most in ex.map(encode,png):
            new[o]=(d,p); was+=most; now+=len(d)
            if q<82 or m<.972: low.append((o,q,round(m,3),round(l,3),most//1024,len(d)//1024))
    print('encoded',len(png),'KB before',was//1024,'after',now//1024); 
    for x in low: print('  look at',*x)
    names={}                                          # what stands in the files now -> what will stand there
    for o,(d,p) in new.items():
        n=f'{stem(o)}-{sha(d)[:8]}.webp'; standing=done[o][0] if o in done else o
        if n!=standing: names[standing]=n
        if REALLY: open(J+n,'wb').write(d)
        done[o]=[n,sha(open(p,'rb').read())]
    # ---- the names, wherever they stand
    pat=re.compile('|'.join(map(re.escape,sorted(names,key=len,reverse=True)))) if names else None
    swap=lambda t:pat.sub(lambda m:names[m.group(0)],t) if pat else t
    where={names.get(done[o][0] if o in done else o,done[o][0]):a for o,a in TRY.items()}
    def lays(x):                                      # where a try-on cut-out lies
        n=0
        if isinstance(x,dict):
            if 'src' in x and 'at' in x:
                a=where.get(x['src'].split('/')[-1].split('#')[0])
                if a is not None and x['at']!=a: x['at']=a; n+=1
            for v in x.values(): n+=lays(v)
        elif isinstance(x,list):
            for v in x: n+=lays(v)
        return n
    dump=lambda x:json.dumps(x,separators=(',',':'),ensure_ascii=False)
    itext=swap(dump(index)); index=json.loads(itext); moved=lays(index); pages={}
    for f in sorted({p['page'] for p in index['pieces']}):
        t0=open(J+f'd/{f}.json',encoding='utf-8').read(); x=json.loads(t0); assert dump(x)==t0,('written differently',f)
        x=json.loads(swap(t0)); moved+=lays(x); t=dump(x)
        if t!=t0:
            n=f"{re.sub(r'-[0-9a-f]{8}$','',f)}-{sha(t.encode())[:8]}"; pages[f]=n
            if REALLY: open(J+f'd/{n}.json','w',encoding='utf-8').write(t)
    for p in index['pieces']: p['page']=pages.get(p['page'],p['page'])
    if REALLY: open(R+'src/data/calm/index.json','w',encoding='utf-8').write(dump(index))
    code=subprocess.run(['git','ls-files','src','scripts','public'],cwd=R,capture_output=True,text=True).stdout.split('\n'); told=[]
    for f in code:
        if not f or f=='src/data/calm/index.json' or f.startswith('public/assets/') or not re.search(r'\.(tsx?|json|css|xml|txt|html|mjs|webmanifest)$',f) or not os.path.exists(R+f): continue
        t0=open(R+f,encoding='utf-8').read(); t=swap(t0)
        for a,b in pages.items(): t=t.replace(a,b)
        if t!=t0:
            told.append(f)
            if REALLY: open(R+f,'w',encoding='utf-8').write(t)
    seen=dump(index)+''.join(open(J+f'd/{f}.json',encoding='utf-8').read() for f in {p['page'] for p in index['pieces']} if os.path.exists(J+f'd/{f}.json'))
    print(len(names),'new names;',moved,'places on her;',len(pages),'pages; in the code:',told)
    if REALLY:
        json.dump(done,open(DONE,'w'),indent=1)
        gone=[o for o in names if o in seen]; missing=[n for n in names.values() if n not in seen]; print('old names still there',gone,'| new names nowhere',missing)
