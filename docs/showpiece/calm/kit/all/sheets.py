"""sheet.py <out> <width> <files...>: pictures side by side"""
import cv2,numpy as np,sys
out,w,*fs=sys.argv[1:]; w=int(w); T=[cv2.imread(f) for f in fs]; T=[cv2.resize(t,(w,int(t.shape[0]*w/t.shape[1])),interpolation=cv2.INTER_AREA) for t in T]; h=max(t.shape[0] for t in T)
cv2.imwrite(out,np.hstack([cv2.copyMakeBorder(t,0,h-t.shape[0],0,12,cv2.BORDER_CONSTANT,value=(170,170,170)) for t in T]))
