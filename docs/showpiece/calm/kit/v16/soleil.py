"""The one pendant that was never photographed on her: its own photograph at 18 mm, on a fine chain of 42 cm of hers. PYTHONPATH=py python3 r25/soleil.py -> n1/on/soleil-petal-pendant.png, n1/moved.json"""
import json,cv2,numpy as np
S='soleil-petal-pendant'; B=cv2.imread('n1/bare3.png').astype(np.float32); C=cv2.imread('n1/on/dewdrop-bezel-necklace.png').astype(np.float32); H,W=B.shape[:2]; CM=W/24.
# the chain alone: what differs from her bare neck, without the pendant that hangs on it
r=(C+3)/(B+3); d=np.abs(C-B).max(2); m=cv2.GaussianBlur((d>14).astype(np.float32),(0,0),1.2).clip(0,1); yy,xx=np.mgrid[:H,:W].astype(np.float32); cx,cy=403,795
m*=1-np.clip((np.where(np.abs(xx-cx)<22,yy,0)-(cy-1))/3,0,1); m=np.dstack([m]*3); r=1+(r-1)*m
y0,y1,y2=490.,float(cy),731.; k=(y2-y0)/(y1-y0); my=np.where(yy>y0,y0+(yy-y0)/k,yy); f=lambda v:cv2.remap(v.astype(np.float32),xx,my.astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
hard=np.clip((np.abs(r-1).max(2)-.14)/.2,0,1)[...,None]; P=np.concatenate([C*hard,hard],2); R=f(r); P=f(P); V=B*R; V=V*(1-P[...,3:])+P[...,:3]
# the pendant: from the photo on its own, without the chain that runs up from it
I=cv2.imread(f'../all/w/{S}-w.png').astype(np.float32); a=cv2.imread(f'../all/w/{S}-w-a.png',0).astype(np.float32)/255; h,w=a.shape; Y,X=np.mgrid[:h,:w].astype(np.float32)
a*=1-np.clip((np.abs(X-503)-46)/3,0,1)*np.clip((424-Y)/3,0,1); a[Y<385]=0
ys,xs=np.where(a>.5); wide=np.ptp(xs); q=1.8*CM/wide; print('pendant',wide,'px of the photo ->',round(wide*q,1),'px, scale',round(q,3))
px,py=503,437; M=np.float64([[q,0,cx-q*px],[0,q,y2+3-q*py]]); sg=(1/q-1)*.42; g=lambda v:cv2.warpAffine(cv2.GaussianBlur(v,(0,0),sg),M,(W,H),flags=cv2.INTER_LINEAR)
L=g(np.concatenate([I*a[...,None],a[...,None]],2)); al=L[...,3]; sh=lambda s,dx,dy,o:cv2.warpAffine(cv2.GaussianBlur(al,(0,0),s),np.float32([[1,0,dx],[0,1,dy]]),(W,H))*o
dark=1-(1-sh(1.6,1.2,2.2,.42))*(1-sh(5,3,6,.28)); V=V*(1-dark[...,None]*np.array([1,.92,.8],np.float32)); warm=np.array([.93,.97,1.0],np.float32)*.985; V=V*(1-al[...,None])+L[...,:3]*warm
cv2.imwrite(f'n1/on/{S}.png',V.clip(0,255).astype(np.uint8)); J=json.load(open('n1/moved.json')); Q=[]
D=J['dewdrop-bezel-necklace']
for x,y in D:
    y=y*H; Q.append([x,round((y0+(min(y,y1)-y0)*k if y>y0 else y)/H,4)])
low=float(np.where(al>.5)[0].max())/H; Q=[p for p in Q if not (cx/W-.045<p[0]<cx/W+.045)]+[[round(cx/W-.04,4),round((y2+18)/H,4)],[round(cx/W,4),round(low,4)],[round(cx/W+.04,4),round((y2+18)/H,4)]]; J[S]=sorted(Q); json.dump(J,open('n1/moved.json','w')); print(J[S])
