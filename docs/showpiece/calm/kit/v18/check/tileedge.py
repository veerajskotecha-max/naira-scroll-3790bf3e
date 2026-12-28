"""PYTHONPATH=py python3 q/tileedge.py : tiles whose picture ends in a shadow or a piece at its own edge"""
import json,sys,cv2,numpy as np; sys.path.insert(0,'q')
from six import merged
from miss import pic,kind
D=merged(); print({k:(v if not isinstance(v,(list,dict)) else type(v).__name__) for k,v in list(D['serpent-wrap-ring'].items())[:40]})
def tiles(p):
    t=p.get('tile'); 
    if isinstance(t,str): yield 'tile',t
    elif isinstance(t,dict):
        for k,v in t.items():
            if isinstance(v,str) and '/' in v: yield 'tile.'+k,v
    elif isinstance(t,list):
        for i,v in enumerate(t):
            if isinstance(v,str): yield f'tile{i}',v
            elif isinstance(v,dict):
                for k,x in v.items():
                    if isinstance(x,str) and '/' in x: yield f'tile{i}.{k}',x
out=[]
for h,p in D.items():
    for k,v in tiles(p):
        if '/h-' in v: continue
        I=pic(v); H,W=I.shape[:2]; d=255-I[...,:3].min(2).astype(int); n=max(2,int(round(max(W*.008,1.5))))
        e={'l':d[:,n],'r':d[:,W-1-n],'t':d[n],'b':d[H-1-n]}
        r={a:(round(float((x>8).mean()),3),int(x.max())) for a,x in e.items() if (x>8).mean()>.015}
        if r: out.append((max(q[0] for q in r.values()),h,kind(p),k,r))
out.sort(reverse=True); print(len(D),len(out)); [print(*o) for o in out[:90]]
