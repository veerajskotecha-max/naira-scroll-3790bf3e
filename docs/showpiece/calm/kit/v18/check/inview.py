"""PYTHONPATH=py python3 q/inview.py : is every piece (each colour too) wholly inside what the camera shows when it is near and when all of her is seen; from the numbers in lay.json and the pictures themselves (cm of her photo)"""
import json,sys,cv2,numpy as np; sys.path.insert(0,'q')
from functools import lru_cache
from six import merged
from miss import kind
D=merged(); L=json.load(open('app3/src/lay.json')); FOOT=L['/her']['at'][3]; TALL=1.2; bad=[]; n=0; near=[]
@lru_cache(60)
def I(f): return cv2.imread('app3/public/'+f,-1)
def box(l):
    f,_,c=l['src'].partition('#'); a=I(f); h,w=a.shape[:2]; c=[float(v) for v in c.split(',')] if c else [0,0,1,1]; a=a[round(c[1]*h):round((c[1]+c[3])*h),round(c[0]*w):round((c[0]+c[2])*w)]
    al=a[...,3] if a.shape[2]==4 else np.full(a.shape[:2],255,np.uint8); 
    if l.get('flip'): al=al[:,::-1]
    # the darkening of her skin (a shadow) is weak: the piece itself is nearly opaque
    m=cv2.morphologyEx((al>150).astype(np.uint8),cv2.MORPH_OPEN,np.ones((2,2),np.uint8)); ys=np.where(m.any(1))[0]; xs=np.where(m.any(0))[0]; H,W=al.shape; x,y,ww,hh=l['at']
    if not len(ys): return None
    return x+xs[0]/W*ww,y+ys[0]/H*hh,x+(xs[-1]+1)/W*ww,y+(ys[-1]+1)/H*hh
for k,l in L.items():
    if k[0]=='/': continue
    h=k.split('/')[0].split('~')[0]; q='ear' if '/ear' in k else kind(D[h]); b=box(l); n+=1
    if b is None: bad.append((k,'empty')); continue
    if q=='ear': W=[12.35,0,10.6]
    elif q=='wrist': W=[9.85,12.05,17.95]
    elif q=='ring': W=[16.4,11.6,11.6]
    else:
        low=l['at'][1]+l['at'][3]; kit=f'{h}/ear' in L
        fr,hi=(.3,low+.6) if kit else ((14+low)/2,max(16.1,(low-13.2)/.86)); y=fr if kit else min(FOOT-hi,fr-hi/2); W=[12.95-hi/TALL/2,y,hi/TALL]
    x0,y0,x1,y1=W[0],W[1],W[0]+W[2],W[1]+W[2]*TALL; m=min(b[1]-y0 if q!='neck' else 9,x1-b[2] if q!='neck' else 9,b[0]-x0 if q!='neck' else 9,y1-b[3]); near.append((round(m,2),k,q))
    if m<.15: bad.append((k,q,'near',[round(v,2) for v in b],[round(v,2) for v in(x0,y0,x1,y1)]))
    a=min(b[0],b[1],28-b[2],33.6-b[3]); 
    if a<.1: bad.append((k,q,'whole look',[round(v,2) for v in b]))
near.sort(); print(n,'laid; nearest to an edge (cm):',near[:14]); print(len(bad),'too near:'); [print(*b) for b in bad]
