"""PYTHONPATH=py python3 q/tryzoom.py <out> <per row> <height> <handle[~Colour][@x0,y0,x1,y1 in cm]> … : the shop's photo of her | the same place in the try-on, as it is packed for the page"""
import sys,json,os; import cv2,numpy as np
out,per,H=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); L=json.load(open('app3/src/lay.json')); R=json.load(open('../all/roles.json')); K=50; P='app3/public/'
C={}
def part(src):
    f,_,at=src.partition('#')
    if f not in C: C[f]=cv2.imread(P+f,-1)
    I=C[f]
    if at:
        x,y,w,h=map(float,at.split(',')); X,Y=I.shape[1],I.shape[0]; I=I[round(y*Y):round((y+h)*Y),round(x*X):round((x+w)*X)]
    return I
def lay(B,l):
    x,y,w,h=l['at']; I=part(l['src']); a,b=round(w*K),round(h*K); I=cv2.resize(I,(a,b),interpolation=cv2.INTER_AREA if a<I.shape[1] else cv2.INTER_CUBIC).astype(np.float32)
    if I.shape[2]==3: I=np.dstack([I,np.full(I.shape[:2],255,np.float32)])
    X,Y=round(x*K),round(y*K); x0,y0=max(X,0),max(Y,0); x1,y1=min(X+a,B.shape[1]),min(Y+b,B.shape[0]); I=I[y0-Y:y1-Y,x0-X:x1-X]; al=I[...,3:]/255; B[y0:y1,x0:x1]=B[y0:y1,x0:x1]*(1-al)+I[...,:3]*al
def shown(h):
    B=np.zeros((round(35.04*K),round(28.02*K),3),np.float32); lay(B,L['/her']); lay(B,L['/hand']); lay(B,L[h]); return B
T=[]
for s in sys.argv[4:]:
    h,_,box=s.partition('@'); b=h.split('~')[0]; x0,y0,x1,y1=map(float,box.split(',')) if box else (10.4,24.8,19.4,33.6)
    B=shown(h)[round(y0*K):round(y1*K),round(x0*K):round(x1*K)].clip(0,255).astype(np.uint8); B=cv2.resize(B,(round(B.shape[1]*H/B.shape[0]),H),interpolation=cv2.INTER_CUBIC); r=R.get(b,{}); i=r.get('h'); f=f'../ref/img/{b}~{i}.jpg'; W=cv2.imread(f) if i is not None and os.path.exists(f) else None
    if W is not None: W=cv2.resize(W,(round(W.shape[1]*H/W.shape[0]),H),interpolation=cv2.INTER_AREA); B=np.hstack([W,np.full((H,4,3),255,np.uint8),B])
    t=np.full((H+20,B.shape[1]+8,3),255,np.uint8); t[20:,:B.shape[1]]=B; cv2.putText(t,s[:70],(2,14),0,.45,(0,0,200),1,cv2.LINE_AA); T.append(t)
rows=[]
for i in range(0,len(T),per):
    r=T[i:i+per]; rows.append(np.hstack(r))
W=max(r.shape[1] for r in rows); S=np.vstack([np.hstack([r,np.full((r.shape[0],W-r.shape[1],3),255,np.uint8)]) for r in rows]); cv2.imwrite(out,S,[1,90]); print(S.shape)
