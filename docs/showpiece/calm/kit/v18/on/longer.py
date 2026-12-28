"""Her photo and her hand 1.5 cm longer at the foot (28.0 x 33.64 cm, 1:1.2): each part carried on along its own edges. PYTHONPATH=py python3 on/longer.py"""
import cv2,numpy as np,os,shutil
N=75
for f in ('her','hand','both'):
    if not os.path.exists(f'on/{f}-1607.png'): shutil.copy(f'on/{f}.png',f'on/{f}-1607.png')
H=cv2.imread('on/her-1607.png').astype(np.float32); A=cv2.imread('on/hand-1607.png',-1).astype(np.float32); h,w=H.shape[:2]; X=np.arange(w,dtype=np.float32)
L=cv2.cvtColor((cv2.GaussianBlur(H,(0,0),1.5)/255).astype(np.float32),cv2.COLOR_BGR2LAB); white=(L[...,0]>62)&(np.hypot(L[...,1],L[...,2])<15)
rows=np.arange(h-170,h); e1=[];e2=[];e3=[]
for y in rows:
    r=white[y]; a=np.where(r[:400])[0].max(); b=np.where(r[430:1150])[0]; e1.append(a); e2.append(430+b.min()); e3.append(430+b.max())
fit=lambda v,n=110,k=1:np.polyfit(rows[-n:]-h,np.array(v)[-n:],k)
p1,p2,p3=fit(e1),fit(e2),fit(e3); print('edges at the foot',[round(float(p[-1]),1) for p in (p1,p2,p3)],'slopes',[round(float(p[0]),2) for p in (p1,p2,p3)])
al=A[...,3]; am=al>200; a1=[];a2=[]
for y in rows: q=np.where(am[y])[0]; a1.append(q.min()); a2.append(q.max())
q1,q2=fit(a1),fit(a2); print('arm',[round(float(p[-1]),1) for p in (q1,q2)],[round(float(p[0]),2) for p in (q1,q2)])
S=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1)); take=lambda M,y,x:cv2.remap(M,x[None].astype(np.float32),np.full((1,w),y,np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)[0]
from scipy.ndimage import gaussian_filter1d as g1
class Edge: # as it is up to the last row, then on along its own slope
    def __init__(s,v,n=60): s.v=g1(np.array(v,float),2,mode='nearest'); s.k=np.polyfit(rows[-n:]-h,s.v[-n:],1)[0]; s.l=float(s.v[-1])
    def __call__(s,d): return s.l+s.k*(d+1) if d>-1 else float(np.interp(d+h,rows,s.v))
p1,p2,p3,q1,q2=[Edge(v) for v in (e1,e2,e3,a1,a2)]; print([(round(p.l,1),round(p.k,2)) for p in (p1,p2,p3,q1,q2)])
FOLD=960.; CR=1115.
nH=[];nA=[]
for j in range(N):
    ys=h-1-j*.93; d=ys-h; E1,E2,E3=p1(j),p2(j),p3(j); s1,s2,s3=p1(d),p2(d),p3(d)
    x=np.interp(X,[0,E1,E1+14,E1+170,w-1],[0,s1,s1+14,E1+170,w-1]); sk=take(H,ys,x); x=np.interp(X,[0,E2-30,E2,FOLD+.10*j,E3,E3+30,w-1],[s2-E2,s2-30,s2,FOLD-.10*j,s3,s3+30,w-1]); sl=take(H,ys,x); k=S((X-E2+7)/5)[:,None]; nH.append(sk*(1-k)+sl*k)
    B1,B2=q1(j),q2(j); b1,b2=q1(d),q2(d); x=np.where(X<B1,X-B1+b1,np.where(X>B2,X-B2+b2,b1+(X-B1)*(b2-b1)/(B2-B1))); nA.append(take(A,ys,x.astype(np.float32)))
O=np.vstack([H,np.stack(nH)]); P=np.vstack([A,np.stack(nA)])
# the light goes on falling as it did over the last rows, not back up again
for M,c in ((O,3),(P,3)):
    g=cv2.GaussianBlur(M[...,:3],(0,0),26); y0=h; tr=(g[h-8]-g[h-95])/87.
    for j in range(N): t=np.clip(tr*(j)*.5,-9,9); cur=g[h+j]; ref=g[h-8]+t; M[h+j,:,:3]+=0*(cur-ref)
O=O.clip(0,255); P=P.clip(0,255); a=P[...,3:]/255; cv2.imwrite('on/her.png',O.round().astype(np.uint8)); cv2.imwrite('on/hand.png',P.round().astype(np.uint8)); cv2.imwrite('on/both.png',(O*(1-a)+P[...,:3]*a).round().astype(np.uint8)); print(O.shape,P.shape)
z=np.hstack([O[1250:],(O*(1-a)+P[...,:3]*a)[1250:]]).astype(np.uint8); cv2.line(z,(0,h-1250),(14,h-1250),(0,0,255),2); cv2.imwrite('q/z.jpg',z,[1,92])
