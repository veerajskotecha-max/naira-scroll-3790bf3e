"""which photographs on white have a piece that leaves them at the left or the right (and is cut hard there) -> app3/src/runs.json {picture: "l" | "r" | "lr"}.  PYTHONPATH=py python3 q/runs.py [sheet]"""
import cv2,json,sys,numpy as np
from functools import lru_cache
@lru_cache(12)
def I(f):
    a=cv2.imread('app3/public/'+f,-1)
    if a.ndim==3 and a.shape[2]==4: k=a[...,3:]/255.; a=(a[...,:3]*k+255*(1-k)).round().astype(np.uint8)
    return a
def pic(src):
    f,_,part=src.partition('#'); a=I(f)
    if not part: return a
    n=[float(v) for v in part.split(',')]; w=a.shape[1]; return a[round(n[0]*w):round((n[0]+n[1])*w)]
M=json.load(open('app3/src/more.json')); C={p['handle']:p for p in json.load(open('app3/src/calm.json')) if p.get('handle')}; A=json.load(open('app3/src/also.json')); W=json.load(open('app3/src/worn.json'))
L={}; WHOLE={'lumiere-oval-necklace'}
for p in M:
    h=p['handle']; c=C.get(h,{})
    for f in (p.get('photos') or c.get('photos') or [])+(A.get(h) or []):
        if f['of']!='worn': L.setdefault(f['src'],(h,'close' if f.get('say')=='Close up' else f['of']))
    for c2 in (p.get('choice') or c.get('choice') or []):
        for o in c2['of']:
            if o.get('whole'): L.setdefault(o['whole']['src'],(h+'~'+o['say'],'whole'))
            j=(W.get(h,{}).get(o['say']) or {}).get('jewel') or o.get('jewel')
            if j: L.setdefault(j,(h+'~'+o['say'],'close'))
out={}; tops=[]; T=[]
for s,(h,of) in L.items():
    a=pic(s); g=255-a.min(2).astype(np.int16); H,w=g.shape; e=max(3,round(w*.012))
    ground=np.median(np.r_[g[e],g[H-1-e],g[:,e],g[:,w-1-e]])
    if np.percentile(np.r_[g[e],g[H-1-e],g[:,e],g[:,w-1-e]],15)>10: continue            # a photograph with its own ground
    t=40; side={'l':(g[:,e]>t).sum()/w,'r':(g[:,w-1-e]>t).sum()/w}; up={'t':(g[e]>t).sum()/w,'b':(g[H-1-e]>t).sum()/w}
    k=''.join(x for x,v in side.items() if v>.012)
    if k and (of=='close' or h in WHOLE): out[s]=k   # a whole piece that fills its picture is not cut
    q=''.join(x for x,v in up.items() if v>.012)
    if q: tops.append((h,of,q,s))
    if k or q: T.append((h,of,k+q,a))
json.dump(dict(sorted(out.items())),open('app3/src/runs.json','w'),ensure_ascii=False,indent=0); print(len(L),'pictures;',len(out),'leave at a side;',{k:sum(v==k for v in out.values()) for k in ('l','r','lr')}); print('at the top or bottom:',[(h,of,q) for h,of,q,_ in tops])
if len(sys.argv)>1:
    n=0; S=[]
    for h,of,k,a in T:
        z=240/a.shape[1]; b=cv2.resize(a,(240,round(a.shape[0]*z)),interpolation=cv2.INTER_AREA)[:300]; b=np.pad(b,((0,300-b.shape[0]),(3,3),(0,0)),constant_values=((225,))); c=np.full((16,b.shape[1],3),235,np.uint8); cv2.putText(c,f'{h[:24]} {of[0]} {k}',(3,12),0,.36,(0,0,0),1,16); S.append(np.vstack([c,b]))
    for i in range(0,len(S),50):
        s=S[i:i+50]
        while len(s)%10: s.append(np.full_like(s[0],255))
        cv2.imwrite(f'{sys.argv[1]}-{n}.jpg',np.vstack([np.hstack(s[j:j+10]) for j in range(0,len(s),10)]),[1,88]); n+=1
    print(len(S),n)
