"""Every bracelet turned level by itself (the main direction of its own picture part near its place) on the true millimetre grid. PYTHONPATH=py python3 r25/autolevel.py <out> <cols> <handles…>  (angles by hand in A)"""
import sys,json,subprocess,cv2,numpy as np
A=dict(l.split() for l in open('q/angles.txt')) if __import__('os').path.exists('q/angles.txt') else {}
out,n=sys.argv[1],int(sys.argv[2]); T=json.load(open('app3/src/tryon.json')); Z=4; R=[]; W_=json.load(open('q/widths.json'))
for h in sys.argv[3:]:
    I=cv2.imread(f'w1/o/{h}.png',-1).astype(np.float32); t=T[h]['arm']; al=I[:,:,3:]/255; K=I[:,:,:3]*al+255*(1-al); hh,ww=K.shape[:2]; c=np.array([t['at'][0]*ww,t['at'][1]*hh]); a=np.radians(float(A.get(h,33))); d=np.array([np.cos(a),np.sin(a)]); nn=np.array([-d[1],d[0]]); W,H=int(240*Z),int(120*Z); M=np.float32([[d[0]*Z,d[1]*Z,0],[nn[0]*Z,nn[1]*Z,0]]); o=c-d*120-nn*60; M[:,2]=-M[:,:2]@o
    C=cv2.warpAffine(K,M,(W,H),flags=cv2.INTER_CUBIC,borderValue=(255,255,255)).clip(0,255).astype(np.uint8); m=5.3*Z
    for k in range(-12,13): y=int(H/2+k*m); cv2.line(C,(0,y),(W,y),(255,60,0) if k%5==0 else (255,190,120),1)
    for k in range(int(W/m)+1): x=int(k*m); k%5==0 and cv2.line(C,(x,0),(x,H),(255,60,0),1)
    cv2.putText(C,f'{h} {W_.get(h,"")}',(8,24),0,.8,(0,0,220),2); R.append(cv2.copyMakeBorder(C,0,6,0,6,cv2.BORDER_CONSTANT,value=(255,255,255)))
while len(R)%n: R.append(np.full_like(R[0],255))
cv2.imwrite(out,np.vstack([np.hstack(R[i:i+n]) for i in range(0,len(R),n)]))
