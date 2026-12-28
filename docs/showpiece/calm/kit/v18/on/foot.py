"""Her photo alone 1.4 cm longer still at the foot (28.0 x 35.04 cm), for the near view of the longest necklaces, and the slip's edge without the notch at the first join. Her hand's picture stays as it is.
PYTHONPATH=py python3 on/foot.py -> on/her.png (1401 x 1752), on/both.png (1682 high, as before)"""
import cv2,numpy as np,os,shutil,sys
from scipy.ndimage import gaussian_filter1d as g1
if not os.path.exists('on/her-1682.png'): shutil.copy('on/her.png','on/her-1682.png'); shutil.copy('on/both.png','on/both-1682.png')
J=1586; N=1752-J; H=cv2.imread('on/her-1607.png').astype(np.float32); h,w=H.shape[:2]; X=np.arange(w,dtype=np.float32); old=cv2.imread('on/her-1682.png').astype(np.float32)
L=cv2.cvtColor((cv2.GaussianBlur(H,(0,0),1.5)/255).astype(np.float32),cv2.COLOR_BGR2LAB); white=(L[...,0]>62)&(np.hypot(L[...,1],L[...,2])<15)
rows=np.arange(h-230,h); e1=[];e2=[];e3=[]
for y in rows:
    r=white[y]; a=np.where(r[:400])[0].max(); b=np.where(r[430:1150])[0]; e1.append(a); e2.append(430+b.min()); e3.append(430+b.max())
print('right edge of the opening, last rows',e2[-30:])
class Edge: # as it is up to row J, then on along its own slope
    def __init__(s,v,n=90): s.v=g1(np.array(v,float),2,mode='nearest'); m=J-rows[0]; s.p=np.polyfit(rows[m-n:m]-J,s.v[m-n:m],1); s.k=s.p[0]; s.l=s.p[1]; s.o=float(np.interp(J,rows,s.v))-s.l
    def __call__(s,d): return s.l+s.k*d+s.o*np.exp(-d/45) if d>0 else float(np.interp(d+J,rows,s.v))
p1,p2,p3=[Edge(v) for v in (e1,e2,e3)]; print('at the join',[(round(p.l,1),round(p.k,2)) for p in (p1,p2,p3)])
S=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1)); take=lambda M,y,x:cv2.remap(M,x[None].astype(np.float32),np.full((1,w),y,np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)[0]
FOLD=960.; out=[]
for j in range(N):
    # rows already there, from the join upwards: up and down again, so the weave never repeats side by side
    d=-(j*.93+.5); E1,E2,E3=p1(j),max(p2(j),p1(j)+1),p3(j); s1,s2,s3=p1(d),p2(d),p3(d); ys=J+d
    x=np.interp(X,[0,E1,E1+14,E1+170,w-1],[0,s1,s1+14,E1+170,w-1]); sk=take(H,ys,x); x=np.interp(X,[0,E2-30,E2,max(FOLD+.10*j,E2+40),E3,E3+30,w-1],[s2-E2,s2-30,s2,FOLD-.10*j,s3,s3+30,w-1]); sl=take(H,ys,x); k=S((X-E2+7)/5)[:,None]; out.append(sk*(1-k)+sl*k)
F=np.stack(out); O=np.vstack([H[:J],F])
# over the join: the photo itself goes over into it within a few rows
for i in range(12): t=(i+1)/13; O[J-12+i]=H[J-12+i]
O=O.clip(0,255); cv2.imwrite('on/her.png',O.round().astype(np.uint8)); A=cv2.imread('on/hand.png',-1).astype(np.float32); a=A[...,3:]/255; B=O[:1682]*(1-a)+A[...,:3]*a; cv2.imwrite('on/both.png',B.round().astype(np.uint8)); print(O.shape,'changed above the join:',float(np.abs(O[:J]-old[:J]).max()))
z=np.hstack([O[1290:],np.vstack([old[1290:],np.full((70,w,3),255,np.float32)])]).astype(np.uint8); cv2.imwrite('q/z.jpg',cv2.resize(z,None,fx=.9,fy=.9,interpolation=cv2.INTER_AREA),[1,92])
