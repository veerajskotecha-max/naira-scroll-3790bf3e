import cv2,sys,numpy as np
# r25/sheets18.py <out> <height> <cols> <pictures…>
out,H,cols=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); V=[]
for f in sys.argv[4:]:
    I=cv2.imread(f)
    if I is None: print('missing',f); continue
    s=H/I.shape[0]; V.append(cv2.copyMakeBorder(cv2.resize(I,None,fx=s,fy=s,interpolation=cv2.INTER_AREA),0,6,0,6,cv2.BORDER_CONSTANT,value=(120,120,200)))
W=max(v.shape[1] for v in V); V=[cv2.copyMakeBorder(v,0,0,0,W-v.shape[1],cv2.BORDER_CONSTANT) for v in V]
while len(V)%cols: V.append(np.zeros_like(V[0]))
cv2.imwrite(out,np.vstack([np.hstack(V[i:i+cols]) for i in range(0,len(V),cols)]))
