"""PYTHONPATH=py python3 q/wholeedge.py : every picture (but the worn ones) whose content reaches its own edge, by role"""
import json,sys,cv2,numpy as np; sys.path.insert(0,'q')
from six import merged
from miss import pic,kind
D=merged(); out=[]
RUN=json.load(open('app3/src/runs.json'))
for h,p in D.items():
    L=[('whole',p['whole']['src'])]+[(f"{f['of']}{i}",f['src']) for i,f in enumerate(p['photos']) if f['of'] not in('worn','her')]
    seen=set()
    for k,v in L:
        if v in seen or v.startswith('p/x-4'): continue
        seen.add(v); I=pic(v); H,W=I.shape[:2]; d=255-I[...,:3].min(2).astype(int); n=max(2,int(round(max(W*.008,1.5))))
        e={'l':d[:,n],'r':d[:,W-1-n],'t':d[n],'b':d[H-1-n]}
        r={a:(round(float((x>8).mean()),3),int(x.max())) for a,x in e.items() if (x>8).mean()>.015}
        if r: out.append((max(q[0] for q in r.values()),h,kind(p),k,RUN.get(v,''),r))
out.sort(key=lambda o:(o[3][:2],-o[0])); print(len(out)); [print(*o) for o in out]
