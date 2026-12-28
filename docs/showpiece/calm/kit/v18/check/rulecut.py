"""PYTHONPATH=py python3 q/rulecut.py : where the part of a picture that stands on the ruler cuts through something that is not white"""
import json,sys,cv2,numpy as np; sys.path.insert(0,'q')
from six import merged
from miss import kind,pic
D=merged(); out=[]
for h,p in D.items():
    r=p.get('real') or {}
    w=r.get('of') or p['whole']; b=w.get('box'); 
    if not b: continue
    I=pic(w['src']); H,W=I.shape[:2]; ar=w['ar']; x0,y0,ww=b[0]*W,b[1]*W,b[2]*W; x1,y1=x0+ww,y0+ww*ar
    d=255-I[...,:3].min(2).astype(int)
    def line(a): return round(float((a>9).sum())/ww,3),int(a.max()) if a.size else 0
    yy0,yy1,xx0,xx1=[int(round(v)) for v in (max(y0,0),min(y1,H-1),max(x0,0),min(x1,W-1))]
    e={'l':line(d[yy0:yy1,min(max(xx0,0),W-1)]),'r':line(d[yy0:yy1,min(xx1,W-1)]),'t':line(d[min(max(yy0,0),H-1),xx0:xx1]),'b':line(d[min(yy1,H-1),xx0:xx1])}
    bad={k:v for k,v in e.items() if v[0]>.02}
    if bad: out.append((max(v[0] for v in bad.values()),h,kind(p),'own' if r.get('of') else 'whole',w.get('soft'),w.get('run'),bad))
out.sort(reverse=True); print(len(out)); [print(*o) for o in out]
