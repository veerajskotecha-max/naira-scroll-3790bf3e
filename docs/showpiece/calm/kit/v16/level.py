"""level.py <out> <handle:x0,y0,x1,y1> ...   the piece turned so that the line from x0,y0 to x1,y1 lies level, on a grid of true millimetres (5.3 dots: a wrist of 5.6 cm; every fifth line darker)"""
import sys,cv2,numpy as np
Z=5; R=[]
for a in sys.argv[2:]:
    h,p=a.split(':'); x0,y0,x1,y1=map(float,p.split(',')); I=cv2.imread(f'w1/o/{h}.png',-1).astype(np.float32); al=I[:,:,3:]/255; K=I[:,:,:3]*al+255*(1-al); d=np.array([x1-x0,y1-y0]); L=np.hypot(*d); d/=L; n=np.array([-d[1],d[0]]); W,H=int((L+30)*Z),int(130*Z)
    M=np.float32([[d[0]*Z,d[1]*Z,0],[n[0]*Z,n[1]*Z,0]]); o=np.array([x0,y0])-d*15-n*65; M[:,2]=-M[:,:2]@o; C=cv2.warpAffine(K,M,(W,H),flags=cv2.INTER_CUBIC,borderValue=(255,255,255)).clip(0,255).astype(np.uint8); m=5.3*Z
    k=0
    while H/2+k*m<H:
        for s in (1,-1): y=int(H/2+s*k*m); cv2.line(C,(0,y),(W,y),(255,60,0) if k%5==0 else (255,190,120),1)
        k+=1
    for k in range(int(W/m)+1): x=int(k*m); cv2.line(C,(x,0),(x,H),(255,60,0) if k%5==0 else (255,190,120),1)
    cv2.putText(C,h,(8,24),0,.9,(0,0,220),2); R.append(C)
W=max(r.shape[1] for r in R); S=[cv2.copyMakeBorder(r,0,8,0,W-r.shape[1],cv2.BORDER_CONSTANT,value=(255,255,255)) for r in R]; cv2.imwrite(sys.argv[1],np.vstack(S))
