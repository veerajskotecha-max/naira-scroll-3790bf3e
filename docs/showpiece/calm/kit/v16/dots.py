"""dots.py <out> <handle> <x0> <y0> <x1> <y1> <zoom>  a part of w1/o/<h>.png with its own dots written on it"""
import sys,cv2,numpy as np
o,h=sys.argv[1:3]; x0,y0,x1,y1=map(int,sys.argv[3:7]); z=float(sys.argv[7]); f=h if h.endswith('.png') else f'w1/o/{h}.png'; I=cv2.imread(f,-1).astype(np.float32); a=I[:,:,3:]/255; K=(I[:,:,:3]*a+255*(1-a))[y0:y1,x0:x1]; K=cv2.resize(K,None,fx=z,fy=z,interpolation=cv2.INTER_CUBIC).clip(0,255).astype(np.uint8)
for x in range((x0+24)//25*25,x1,25): cv2.line(K,(int((x-x0)*z),0),(int((x-x0)*z),K.shape[0]),(255,120,0) if x%50==0 else (230,200,160),1); x%50==0 and cv2.putText(K,str(x),(int((x-x0)*z)+2,14),0,.5,(0,0,255),1)
for y in range((y0+24)//25*25,y1,25): cv2.line(K,(0,int((y-y0)*z)),(K.shape[1],int((y-y0)*z)),(255,120,0) if y%50==0 else (230,200,160),1); y%50==0 and cv2.putText(K,str(y),(2,int((y-y0)*z)-3),0,.5,(0,0,255),1)
cv2.imwrite(o,K)
