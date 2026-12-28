"""Ruler pictures whose shown part is wider or higher than the piece in it (then the ruler starts beside the piece), or cuts it.  PYTHONPATH=py:q python3 q/rulerim.py"""
import six,cv2,numpy as np
M=six.merged()
for h,p in M.items():
    r=p.get('real') or {}
    if not r.get('cm'): print('no ruler',h); continue
    w=r.get('of') or p['whole']; im=six.pic(w['src']); im=im if isinstance(im,np.ndarray) else np.array(im.convert('RGBA'))
    im=im.astype(np.float32)
    if im.shape[2]==4: a=im[...,3:]/255; im=im[...,:3]*a+255*(1-a)
    H,B=im.shape[:2]; x,y,b=w.get('box') or (0,0,1); x0,y0,bw=x*B,y*B,b*B; bh=min(bw*w['ar'],H-y0); c=im[int(y0):int(round(y0+bh)),int(x0):int(round(x0+bw))]
    d=(255-c.min(2)); ink=d>26; col=ink.sum(0)>max(2,.006*c.shape[0]); row=ink.sum(1)>max(2,.006*c.shape[1]); X=np.flatnonzero(col); Y=np.flatnonzero(row)
    if not len(X): print('empty',h); continue
    l,ri,t,bo=X[0]/c.shape[1],1-(X[-1]+1)/c.shape[1],Y[0]/c.shape[0],1-(Y[-1]+1)/c.shape[0]
    if max(l,ri)>.035 or max(t,bo)>.07: print(f'{h:38s} left {l:.3f} right {ri:.3f} top {t:.3f} foot {bo:.3f} cm {r["cm"]} box {w.get("box")} ar {w["ar"]}')
