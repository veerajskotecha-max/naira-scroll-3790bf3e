"""Chains the first cut had lost: the silver snake chain with its clasp, the end of the box chain. python3 strands.py -> e2/"""
import cv2,numpy as np, outline as T; from beads import canvas,ring,poly,small,out,S8; W=T.W
def strand(m,P):
    """x, y, half width along the chain"""
    P=np.array(P,float); n=len(P); t=np.linspace(0,n-1,(n-1)*30+1); from scipy.interpolate import PchipInterpolator as C; Q=np.stack([C(range(n),P[:,i])(t) for i in range(3)],1)
    d=np.gradient(Q[:,:2],axis=0); d/=np.linalg.norm(d,axis=1)[:,None]; N=np.stack([-d[:,1],d[:,0]],1)*Q[:,2:3]; poly(m,np.vstack([Q[:,:2]+N,(Q[:,:2]-N)[::-1]]),smooth=False)
def differs(I,lo,hi,k=81):
    L=cv2.cvtColor(cv2.GaussianBlur(I,(0,0),.7).astype(np.float32)/255,cv2.COLOR_BGR2LAB); B=np.dstack([cv2.medianBlur(I[...,c],k) for c in range(3)]); B=cv2.cvtColor(cv2.GaussianBlur(B,(0,0),8).astype(np.float32)/255,cv2.COLOR_BGR2LAB); d=np.linalg.norm(L-B,axis=2); return cv2.GaussianBlur(np.clip((d-lo)/(hi-lo),0,1),(0,0),.5)
def silver():
    k='serpentine-whisper-chain-silver'; I=cv2.imread(W.S+f"stones/all/{k}__{W.R[k]['w']}.jpg"); h,w=I.shape[:2]; q=lambda P: [(x/2.4+480,y/2.4+200) for x,y in P]
    a=W.alpha(k,'w',(h,w)); a=np.clip((W.solid(a)-.32)/.5,0,1).astype(np.float32); keep=np.ones((h,w),np.float32); keep[225:360,830:]=0; keep[380:520,440:640]=0
    m=canvas(w,h); strand(m,[(470,256,9),(535,247,9),(601,241.7,8.5),(667,246,8.5),(720,250,9.5),(747,252,10),(797,256,11),(838,272,11),(880,287.5,10.5),(922,304,10),(963,324,10.5),(1005,345,10.5)])
    strand(m,[(512,338,9),(563,309,10),(605,289,10),(647,273,10),(688,262,9),(730,254,9),(760,258,8),(785,267,8),(813,281,9),(842,304,9),(863,333,10),(873,360,10),(867,387,10.5),(855,408,10),(846,419,8)])
    poly(m,q([(-10,352),(45,322),(65,325),(92,350),(32,405),(-10,412)]),smooth=False)
    poly(m,q([(620,600),(780,562),(812,563),(840,588),(850,612),(832,634),(660,682),(625,690),(588,686),(604,640)]),smooth=False); poly(m,q([(785,580),(800,572),(815,575),(812,590),(790,595)]),0); poly(m,q([(630,632),(655,626),(660,640),(640,655),(630,648)]),0)
    strand(m,[(816,442,3),(828,440,4),(842,432,5),(850,420,5)])
    g=canvas(w,h); ring(g,572/2.4+480,648/2.4+200,50/2.4); ring(g,572/2.4+480,650/2.4+200,37/2.4,0); m=np.maximum(m,g)
    poly(m,q([(350,692),(338,668),(385,625),(440,601),(456,612),(530,611),(560,640),(570,690),(545,722),(490,728),(430,722),(390,707)])); poly(m,q([(463,640),(490,628),(520,626),(531,650),(525,680),(480,682),(462,665)]),0)
    b=canvas(w,h); strand(b,[(478,378,13),(481,400,13),(486,425,13),(498,450,13),(518,466,13),(540,472,13),(560,477,13),(588,475,15),(612,478,12),(625,476,10)]); e=small(b,w,h)*differs(I,5,13)
    A=np.maximum(np.maximum(a*keep,small(m,w,h)),e); out(k,'w',I,A,38)
def box():
    k='charm-box-chain'; I=cv2.imread(W.S+f"stones/all/{k}__{W.R[k]['w']}.jpg"); h,w=I.shape[:2]; a=W.alpha(k,'w',(h,w)); a=np.clip((W.solid(a)-.32)/.5,0,1).astype(np.float32); m=canvas(w,h); strand(m,[(697,330,9),(716,300,8),(742,260,8),(758,237,8.5),(768,220,9)]); ring(m,771,215,9.5); out(k,'w',I,np.maximum(a,small(m,w,h)),45)
if __name__=='__main__': silver(); box()
