"""The earrings that keep their picture, brought to the same 100 dots a cm, gold and shade as the new ones: PYTHONPATH=py:../models:../all:on:q python3 on/touch.py [names] -> on/er/<name>.png/.json (never over one made by studio.py)"""
import cv2,json,os,sys,numpy as np; W=sys.argv[1:]; sys.argv=['x']
import studio as S, brace as B, ears as E
K=S.K; T={
 'emerald-square-ear-cuff':dict(gold=74.,rich=42.), 'crystal-pear-ear-cuff':dict(gold=74.,rich=42.),
 'emerald-deco-hoops':dict(grey=.85), 'tri-row-baguette-hoops':dict(grey=.8), 'verdant-circlet-hoops':dict(grey=.7),
 'fish-drop-earrings':dict(), }
def one(n,src,l,o,t):
    c=E.pic(src); mir=l.get('side',1)<0; ax,ay=l['at']; c=c[:,::-1] if mir else c; ax=1-ax if mir else ax; w=l['w']*K*o.get('f',1)*t.get('f',1)*S.EF.get(n.split('~')[0],1.); s=w/c.shape[1]; a=c[...,3]/255; C=c[...,:3].copy(); wt=cv2.GaussianBlur(a,(0,0),2)[...,None]; D=np.where(a[...,None]>.6,C,cv2.GaussianBlur(C*a[...,None],(0,0),2)/np.maximum(wt,1e-3)).astype(np.float32)
    if t.get('gold'): D=B.onegold(D,a,dict(gold=t['gold'],rich=t['rich']))
    if t.get('grey'): g=B.lab(D.clip(0,255).astype(np.float32)); k=t['grey']*S.sm(g[...,1],-9.,-3.); g[...,1]*=1-k; g[...,2]=g[...,2]*(1-k)-1.*k; D=S.bgr(g)
    X=E.EAR[0]+o.get('dx',0); Y=E.EAR[1]+o.get('dy',0); A=np.float32([[s,0,X*K-ax*w],[0,s,Y*K-ay*w*c.shape[0]/c.shape[1]]]); pre=np.dstack([D*a[...,None],a]).astype(np.float32); f=1/s; pre=cv2.GaussianBlur(pre,(0,0),.42*f) if f>1.15 else pre
    if o.get('turn'): ys,xs=np.where(a>.5); m=np.array([xs.mean(),ys.mean(),1.]); q=A@m; R=cv2.getRotationMatrix2D((float(q[0]),float(q[1])),o['turn'],1.); A=(np.vstack([R,[0,0,1]])@np.vstack([A,[0,0,1]]))[:2].astype(np.float32)
    size=(2300,1300); P=cv2.warpAffine(pre,A,size,flags=cv2.INTER_CUBIC); a=P[...,3].clip(0,1); O=P[...,:3]/np.maximum(a,1e-3)[...,None]; _,skin=S.lobe(); z=np.zeros((size[1],size[0]),np.float32); h,w_=min(z.shape[0],skin.shape[0]),min(z.shape[1],skin.shape[1]); z[:h,:w_]=skin[:h,:w_]
    sh=lambda dx,dy,b:cv2.GaussianBlur(cv2.warpAffine(a,np.float32([[1,0,dx*K],[0,1,dy*K]]),size),(0,0),b*K); u=t.get('shade',.8); q=(1-(1-sh(.03,.05,.04)*.40*u)*(1-sh(.07,.12,.11)*.26*u))*z; al=a+(1-a)*q; o_=(O*a[...,None]+np.float32([26,42,74])*((1-a)*q)[...,None])/np.maximum(al,1e-3)[...,None]; ys,xs=np.where(al>.012); b=(xs.min(),ys.min(),xs.max()+1,ys.max()+1)
    Q=np.dstack([o_,al*255])[b[1]:b[3],b[0]:b[2]].clip(0,255).round().astype(np.uint8); cv2.imwrite(f'on/er/{n}.png',Q); json.dump({'at':(int(b[0]),int(b[1])),'K':K,'size':Q.shape[1::-1],'touch':1},open(f'on/er/{n}.json','w')); ya,xa=np.where(a>.5); print(f'{n:34s} {(xa.max()-xa.min())/K*10:.1f} x {(ya.max()-ya.min())/K*10:.1f} mm, source {c.shape[1]/(l["w"]*o.get("f",1)):.0f} dots a cm',flush=True)
for h in E.H:
    l=E.lobe(h); o=E.SEAT.get(h,{})
    for n,src in [(h,l['src'])]+[(f'{h}~{c}',v) for c,v in E.OLD['worn'].get(h,{}).items() if E.M[h].get('place','ear')=='ear']:
        if W and n not in W: continue
        if n in S.R or os.path.exists(f'on/er/{n}.json') and not json.load(open(f'on/er/{n}.json')).get('touch'): continue
        one(n,src,l,o,T.get(h,{}))
