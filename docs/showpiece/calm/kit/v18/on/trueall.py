"""The colour of the stones back to that of the shop's own photo (only the stones, and blue spots in clear stones; gold, silver, pearls and the white stay).
PYTHONPATH=py:../models:../all python3 on/trueall.py <part> <of> [key ...]   -> on/true/<key>.png ; putall.py takes these"""
import cv2,numpy as np,json,sys,os; sys.path[:0]=['on','q','../models','../all']
cv2.setNumThreads(1)
from fix import frame,entry,sm
from scipy import ndimage as nd
good={l.strip() for l in open('on/good.txt') if l.strip()}
lab=lambda F:cv2.cvtColor(F.astype(np.float32),cv2.COLOR_BGR2LAB); G=lambda I,s:cv2.GaussianBlur(I.astype(np.float32),(0,0),s)
def true(k,q=.88,ql=.5,warm=.35,J=None):
    f='on/fx/'+k.replace(':','-')+'.png'; X,T,_=frame(k,1.4); J=(cv2.imread(f) if k in good and os.path.exists(f) else T) if J is None else J; h,w=J.shape[:2]; s=w/900
    F=cv2.resize(X,(w,h),interpolation=cv2.INTER_AREA).astype(np.float32)/255; Y=J.astype(np.float32)/255
    bare=(cv2.erode((Y.min(2)>.975).astype(np.uint8),np.ones((9,9),np.uint8))>0)&(F.min(2)<.995); g=np.median(F[bare],0) if bare.sum()>800 else np.array([.84,.90,.95],np.float32); l=float(g.mean()); N=(F*(l/g)**warm*(.94/max(l,.7))**.5).clip(0,1)
    a,b,t=lab(F),lab(Y),lab(N); hue=lambda L:np.degrees(np.arctan2(L[...,2],L[...,1]))%360; A=G(a,1.*s); B=G(b,1.*s); ha,hb=hue(A),hue(B); ca,cb=np.hypot(A[...,1],A[...,2]),np.hypot(B[...,1],B[...,2])
    warmhue=lambda h:sm(h,30,42)*(1-sm(h,100,114)); cold=lambda h:sm(h,125,150)*(1-sm(h,335,350))
    stone=np.maximum((1-warmhue(ha))*sm(ca,14,22),cold(ha)*sm(ca,3.,7.))*np.maximum((1-warmhue(hb))*sm(cb,8,14),cold(hb)*sm(cb,3.,7.))
    blue=sm(-(B[...,2]-G(t,1.*s)[...,2]),3.,7.)*sm(-B[...,2],1.5,5.)          # a spot that is blue in the picture and not in the photo
    m=np.maximum(stone,blue).astype(np.float32); m=G(cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3),np.uint8)),.7*s)*(1-sm(Y.min(2),.955,.985))
    d=G(t,1.6*s)-G(b,1.6*s); out=b.copy(); out[...,1]+=m*q*d[...,1]; out[...,2]+=m*q*d[...,2]; out[...,0]+=(m*np.maximum(stone,.0)*ql*np.clip(d[...,0],-14,6)).astype(np.float32)
    R=(cv2.cvtColor(out,cv2.COLOR_LAB2BGR).clip(0,1)*255).round().astype(np.uint8); return R,J,cv2.resize(X,(w,h),interpolation=cv2.INTER_AREA),m
if __name__=='__main__':
    part,of=int(sys.argv[1]),int(sys.argv[2]); K=sys.argv[3:] or json.load(open('q/truekeys.json'))[part::of]
    for k in K:
        try: R,J,X,m=true(k); cv2.imwrite('on/true/'+k.replace(':','-')+'.png',R); print(k,round(float(m.mean()),3),flush=True)
        except Exception as e: print('!!',k,repr(e)[:120],flush=True)
