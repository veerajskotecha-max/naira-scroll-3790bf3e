"""The slip in the crescent pendant's photo of the try-on: whole to her hand at the right, its edges even. PYTHONPATH=py python3 r25/crescent.py [write]"""
import cv2,numpy as np,os,shutil,sys
f='app3/public/p/pearl-crescent-pendant-on.webp'; k='q/pearl-crescent-before22.webp'; os.path.exists(k) or shutil.copy(f,k)
I=cv2.imread(k).astype(np.float32); H,W=I.shape[:2]; q=1160/1100
L=cv2.cvtColor(I/255,cv2.COLOR_BGR2LAB); S=((L[...,0]>np.where(np.arange(W)[None]>W*.6,38,58))&(np.hypot(L[...,1],L[...,2])<13)).astype(np.uint8); S[:590]=0
S=cv2.morphologyEx(cv2.morphologyEx(S,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8)),cv2.MORPH_OPEN,np.ones((5,5),np.uint8)); n,lab,st,_=cv2.connectedComponentsWithStats(S)
S=np.isin(lab,[i for i in range(1,n) if st[i,4]>9000]).astype(np.uint8)
P=np.int32([[x*q,y*q] for x,y in [(1030,1150),(1038,1185),(1042,1215),(1047,1246),(1024,1262),(998,1280),(960,1304),(925,1322),(940,1290),(980,1250),(1000,1215),(1010,1170)]]); G=np.zeros((H,W),np.uint8); cv2.fillPoly(G,[P],1)
T=np.maximum(S,G); a=cv2.GaussianBlur(T.astype(np.float32),(0,0),6); a=(a>.5).astype(np.float32); a=cv2.GaussianBlur(a,(0,0),1.1)
# each side's own colour, carried on over the edge
def on(m,s):
    w=cv2.erode(m,np.ones((7,7),np.uint8)).astype(np.float32); O=np.zeros_like(I); D=np.zeros((H,W),np.float32)
    for sg,v in((s,1.),(s*4,1e-3),(s*12,1e-6)):
        d=cv2.GaussianBlur(w,(0,0),sg); O+=cv2.GaussianBlur(I*w[...,None],(0,0),sg)*v; D+=d*v
    return O/np.maximum(D,1e-9)[...,None]
hand=np.zeros((H,W),np.uint8); cv2.fillPoly(hand,[np.int32([[x*q,y*q] for x,y in [(1100,1180),(1075,1195),(1048,1247),(1000,1280),(950,1311),(850,1366),(1100,1366)]])],1)
sk=((1-cv2.dilate(T,np.ones((5,5),np.uint8)))&(1-hand)).astype(np.uint8)
F=on(S,5); B=on(sk,6); r=np.random.default_rng(4); N=cv2.GaussianBlur(r.normal(0,1,(H,W)).astype(np.float32),(0,0),1.0)[...,None]*5
keep=cv2.GaussianBlur(cv2.erode(S,np.ones((5,5),np.uint8)).astype(np.float32),(0,0),1.6)[...,None]; F=I*keep+(F+N*.5)*(1-keep)   # the slip that is there stays as it is
C=a[...,None]*F+(1-a[...,None])*(B+N)
Z=np.zeros((H,W),np.float32)
def zone(x0,y0,x1,y1): Z[int(y0*q):int(y1*q),int(x0*q):int(x1*q)]=1
zone(60,900,125,1366); zone(155,600,185,870); zone(985,1000,1060,1300)
e=cv2.morphologyEx(T,cv2.MORPH_GRADIENT,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(17,17))).astype(np.float32); g=np.maximum(e,cv2.dilate(G,np.ones((9,9),np.uint8)).astype(np.float32)*(1-hand)); g=cv2.GaussianBlur(g*Z*(1-hand),(0,0),2.2)[...,None]
O=(I*(1-g)+C*g).clip(0,255).astype(np.uint8)
v=lambda J,x0,y0,x1,y1: cv2.resize(J[int(y0*q):int(y1*q),int(x0*q):int(x1*q)],None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC)
A=np.hstack([v(J,0,900,220,1366) for J in(I.astype(np.uint8),O)]+[v(J,850,900,1100,1366) for J in(I.astype(np.uint8),O)]); cv2.imwrite('q/v19/cres.jpg',A,[1,92])
if 'write' in sys.argv: cv2.imwrite(f,O,[cv2.IMWRITE_WEBP_QUALITY,88]); print('written')
