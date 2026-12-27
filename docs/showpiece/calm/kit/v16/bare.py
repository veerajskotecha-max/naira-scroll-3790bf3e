"""Her bare finger, put together from five photos of the same hand with different rings: PYTHONPATH=py python3 r25/bare.py -> r25/bare/<ring>.png (each ring's own photo without the ring), q/look1.jpg"""
import sys,os,json; sys.path[:0]=['py']
import cv2,numpy as np
H=['mixed-cut-quartet-ring','marquise-baguette-open-ring','pave-zigzag-ring','pave-bypass-ring','crystal-baguette-eternity-ring']
os.makedirs('q/o-before16rings',exist_ok=True)
def own(h):
    b=f'q/o-before16rings/{h}.png'
    if not os.path.exists(b): cv2.imwrite(b,cv2.imread(f'w1/o/{h}.png',-1))
    return cv2.imread(b,-1)
J={h:json.load(open(f'w1/o/{h}.json')) for h in H}
def frame(h,s): j=J[h]; return j['at'][0]*s[1],j['at'][1]*s[0]        # middle of the ring; marks are 1/3.79 dots from 62 above and left of it
P={'mixed-cut-quartet-ring':['40,290 35,320 60,375 110,430 190,445 235,400 240,355 305,290 350,240 400,205 470,175 470,110 350,20 275,20 262,80 190,150 155,185 105,250'],
'marquise-baguette-open-ring':['80,200 115,195 265,325 285,375 215,380 190,455 120,455 125,350 80,275','185,150 250,88 280,95 350,150 400,125 430,140 430,165 345,185 380,205 375,235 320,295 185,175'],
'pave-zigzag-ring':['82,215 110,185 300,212 285,85 310,68 337,85 392,245 375,280 145,262 205,395 200,470 160,470 160,390','325,100 445,130 445,190 420,190 335,140'],
'pave-bypass-ring':['265,75 312,105 115,435 65,420 90,325 180,185','180,345 235,380 340,240 400,175 470,185 470,150 400,112 330,155 230,270'],
'crystal-baguette-eternity-ring':['320,78 400,125 470,165 470,205 390,172 300,212 235,310 222,420 260,470 190,460 105,375 105,325 190,175 260,88']}
def along(F,m,ang=33.):
    """what lies under m, carried over from both sides along the finger"""
    H,W=m.shape; R=cv2.getRotationMatrix2D((W/2,H/2),ang,1); n=int(np.hypot(H,W)); R[:,2]+=[n/2-W/2,n/2-H/2]; G=cv2.warpAffine(F,R,(n,n),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).astype(np.float32); k=cv2.warpAffine((m>0).astype(np.uint8)*255,R,(n,n))>8; o=cv2.blur(G,(5,3)); O=G.copy()
    for y in np.where(k.any(1))[0]:
        x=np.where(k[y])[0]; c=np.split(x,np.where(np.diff(x)>1)[0]+1)
        for r in c:
            a,b=max(r[0]-4,0),min(r[-1]+4,n-1); t=((r-a)/(b-a))[:,None]; t=t*t*(3-2*t); O[y,r]=o[y,a]*(1-t)+o[y,b]*t
    q=cv2.GaussianBlur(O,(0,0),1.6); O=np.where(k[...,None],q,O); g=G-cv2.GaussianBlur(G,(0,0),2.5); g=np.roll(g,-60,1).clip(-9,9)*(~np.roll(k,-60,1))[...,None]; O=O+g*k[...,None]*.8
    return cv2.warpAffine(O.clip(0,255),cv2.invertAffineTransform(R),(W,H),flags=cv2.INTER_CUBIC).clip(0,255)
def mask(h,s,grow=2):
    x,y=frame(h,s); m=np.zeros(s[:2],np.uint8)
    for p in P[h]: cv2.fillPoly(m,[np.int32([[int((x-62+float(v.split(',')[0])/3.79)*8),int((y-62+float(v.split(',')[1])/3.79)*8)] for v in p.split()])],255,cv2.LINE_AA,3)
    return cv2.dilate(m,cv2.getStructuringElement(2,(2*grow+1,2*grow+1)))
if __name__=='__main__':
    L={h:own(h) for h in H}; K={h:mask(h,L[h].shape) for h in H}; os.makedirs('r25/bare',exist_ok=True); V=[]; W0={'mixed-cut-quartet-ring':np.eye(2,3)}
    g=lambda I: cv2.cvtColor(I[...,:3],cv2.COLOR_BGR2GRAY).astype(np.float32); s=cv2.SIFT_create(4000)
    def align(A,B,ka,kb,R):      # B laid on A: from marks, then exactly, around the ring
        p,da=s.detectAndCompute(g(A).astype(np.uint8),((A[...,3]>200)*(ka==0)).astype(np.uint8)*255); q,db=s.detectAndCompute(g(B).astype(np.uint8),((B[...,3]>200)*(kb==0)).astype(np.uint8)*255); m=[u for u,v in cv2.BFMatcher().knnMatch(da,db,k=2) if u.distance<.8*v.distance]; M,_=cv2.estimateAffinePartial2D(np.float32([p[u.queryIdx].pt for u in m]),np.float32([q[u.trainIdx].pt for u in m]),ransacReprojThreshold=2); M=M.astype(np.float32)
        w=(R*(ka==0)*(cv2.warpAffine(255-kb,M,A.shape[1::-1],flags=cv2.WARP_INVERSE_MAP)>200)*(A[...,3]>250)).astype(np.uint8); w=(cv2.warpAffine(w,M,B.shape[1::-1],flags=cv2.INTER_NEAREST)); hp=lambda I:(lambda G:G-cv2.GaussianBlur(G,(0,0),25))(g(I)); b=lambda G:cv2.GaussianBlur(G,(0,0),1.2)
        cc,M=cv2.findTransformECC(b(hp(A)),b(hp(B)),M,cv2.MOTION_AFFINE,(3,200,1e-6),w,5); return M,cc
    e3=lambda M: np.vstack([M,[0,0,1]]).astype(np.float64); A=L[H[0]]; x,y=frame(H[0],A.shape); R=np.zeros(A.shape[:2],np.uint8); cv2.circle(R,(int(x),int(y)),120,1,-1); T={H[0]:np.eye(3)}; CC={H[0]:1.}
    for k in H[1:]: M,CC[k]=align(A,L[k],K[H[0]],K[k],R); T[k]=e3(M)
    print(CC)
    for h in H:
        A=L[h]; hh,ww=A.shape[:2]; x,y=frame(h,A.shape); own_=(K[h]==0).astype(np.float32); num=np.zeros((hh,ww,3)); den=np.zeros((hh,ww)); say=[]
        for k in H:
            if k==h: continue
            M=(T[k]@np.linalg.inv(T[h]))[:2].astype(np.float32); w=cv2.warpAffine(L[k],M,(ww,hh),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP).astype(np.float32); ok=(cv2.warpAffine(255-cv2.dilate(K[k],np.ones((5,5))),M,(ww,hh),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP)>250)&(w[...,3]>250)
            both=(ok&(own_>0)&(A[...,3]>250)).astype(np.float32); f=lambda Z: cv2.GaussianBlur(Z,(0,0),12); off=np.dstack([f((A[...,c].astype(np.float32)-w[...,c])*both)/(f(both)+1e-3) for c in range(3)]); wt=cv2.GaussianBlur(cv2.erode(ok.astype(np.uint8),np.ones((3,3))).astype(np.float32),(0,0),2)*ok*CC[k]**8; num+=(w[...,:3]+off)*wt[...,None]; den+=wt
        hole=((den<.05)&(K[h]>0)).astype(np.uint8); F=(num/np.maximum(den,1e-6)[...,None]).clip(0,255).astype(np.uint8)
        F=np.where((den<.05)[...,None]&(K[h]==0)[...,None],A[...,:3],F).astype(np.uint8)
        hole=cv2.dilate(hole,cv2.getStructuringElement(2,(9,9))); F=np.where(hole[...,None]>0,along(F,hole),F).astype(np.uint8)
        t=cv2.GaussianBlur((cv2.dilate(K[h],np.ones((9,9)))>0).astype(np.float32),(0,0),1.5)[...,None]; B=(A[...,:3]*(1-t)+F*t).clip(0,255).astype(np.uint8); cv2.imwrite(f'r25/bare/{h}.png',B); print(h,say,'left to fill',int(hole.sum()))
        c=lambda I: cv2.resize(I[int(y)-75:int(y)+75,int(x)-62:int(x)+88,:3],(376,376),interpolation=cv2.INTER_CUBIC); m=A[...,:3].copy(); m[K[h]>0]=m[K[h]>0]//2+np.array([120,0,0],np.uint8); m[hole>0]=(0,0,255); V.append(np.vstack([c(A),c(m),c(B)]))
    cv2.imwrite('q/look1.jpg',np.hstack(V),[1,90])
