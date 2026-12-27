"""a cut-out arm on a bright ground with its own dots, to trace what does not belong to it. PYTHONPATH=py python3 r25/edges.py <out> <zoom> <handle:x0,y0,x1,y1> …"""
import sys,cv2,numpy as np
z=float(sys.argv[2]); R=[]
for a in sys.argv[3:]:
    h,b=a.split(':'); I=cv2.imread(f'w1/o/{h}.png',-1); H,W=I.shape[:2]; x0,y0,x1,y1=[int(v) for v in b.split(',')]; x1,y1=min(x1,W),min(y1,H); al=I[...,3:]/255.; C=(I[...,:3]*al+np.array([255,150,255])*(1-al))[y0:y1,x0:x1].astype(np.uint8); C=cv2.resize(C,None,fx=z,fy=z,interpolation=cv2.INTER_CUBIC)
    for x in range((x0+49)//50*50,x1,50): cv2.line(C,(int((x-x0)*z),0),(int((x-x0)*z),C.shape[0]),(230,120,0),1); cv2.putText(C,str(x),(int((x-x0)*z)+2,12),0,.42,(0,0,200),1,16)
    for y in range((y0+49)//50*50,y1,50): cv2.line(C,(0,int((y-y0)*z)),(C.shape[1],int((y-y0)*z)),(230,120,0),1); cv2.putText(C,str(y),(2,int((y-y0)*z)-2),0,.42,(0,0,200),1,16)
    cv2.putText(C,f'{h} {W}x{H}',(40,30),0,.55,(200,0,0),2,16); R.append(C)
m=max(c.shape[0] for c in R); cv2.imwrite(sys.argv[1],np.hstack([cv2.copyMakeBorder(c,0,m-c.shape[0],0,8,cv2.BORDER_CONSTANT,value=(255,255,255)) for c in R]),[1,92])
