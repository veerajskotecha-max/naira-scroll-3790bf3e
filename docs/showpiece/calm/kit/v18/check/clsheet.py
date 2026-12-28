"""PYTHONPATH=py python3 q/clsheet.py <folder> <out> <per row> <width> <name-close|name-whole> ..."""
import cv2,sys,numpy as np
d,out,n,w=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); T=[]
for a in sys.argv[5:]:
    i=cv2.imread(f'{d}/{a}.jpg'); i=cv2.resize(i,(w,int(w*1.2)),interpolation=cv2.INTER_AREA); cv2.putText(i,a,(6,16),0,.45,(255,255,255),3,16); cv2.putText(i,a,(6,16),0,.45,(0,0,170),1,16); T.append(i)
while len(T)%n: T.append(np.full_like(T[0],255))
cv2.imwrite(out,np.vstack([np.hstack(T[i:i+n]) for i in range(0,len(T),n)]),[1,92])
