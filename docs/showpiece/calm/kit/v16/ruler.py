"""Every bracelet close by with a bar as long as the width the shop states (x 1.05: between the two honest scales). PYTHONPATH=py python3 r25/ruler.py <out> <part> <of> [handles]"""
import sys,json,cv2,numpy as np
T=json.load(open('app3/src/tryon.json')); J=json.load(open('q/widths.json')); out,part,of=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); H=sys.argv[4:] or sorted(J); H=[h for i,h in enumerate(H) if i%of==part]
Z=3; R=[]
for h in H:
    I=cv2.imread(f'w1/o/{h}.png',-1).astype(np.float32); t=T[h]['arm']; a=I[:,:,3:]/255; K=I[:,:,:3]*a+255*(1-a); hh,ww=K.shape[:2]; s=ww/t['w']; x,y=t['at'][0]*ww,t['at'][1]*hh; r=3.4*s
    M=np.float32([[Z*48/s,0,-(x-r)*Z*48/s],[0,Z*48/s,-(y-r*.8)*Z*48/s]]); W,Hh=int(6.8*48*Z),int(5.44*48*Z); C=cv2.warpAffine(K,M,(W,Hh),flags=cv2.INTER_CUBIC,borderValue=(255,255,255)); C=np.clip(C,0,255).astype(np.uint8)
    w=J[h]; L=int(w*1.05*4.8*Z)
    for (px,py) in ((W//2-L//2,Hh-150),(40,60),(W-60-L,60)): cv2.line(C,(px,py),(px,py+0),(0,0,0),1)
    cv2.rectangle(C,(24,60),(24+L,72),(0,0,230),-1); cv2.rectangle(C,(24,90),(36,90+L),(0,0,230),-1); cv2.putText(C,f'{h} {w}',(24,40),0,1.0,(0,0,200),2); cv2.circle(C,(W-90,Hh-90),L//2,(0,0,230),3); R.append(cv2.copyMakeBorder(C,0,6,0,6,cv2.BORDER_CONSTANT,value=(180,180,180)))
n=4
while len(R)%n: R.append(np.full_like(R[0],255))
S=np.vstack([np.hstack(R[i:i+n]) for i in range(0,len(R),n)]); cv2.imwrite(out,cv2.resize(S,None,fx=.62,fy=.62,interpolation=cv2.INTER_AREA))
