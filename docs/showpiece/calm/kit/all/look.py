# python3 look.py <kind> <from> <to> <out> [cols]: tiles side by side
import cv2,sys,json,os,numpy as np
k,a,b,o=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]; n=int(sys.argv[5]) if len(sys.argv)>5 else 17; O=json.load(open('order.json')); T=[]
for i in range(a,b):
    f=f'tile/{O[i]}-{k}.png'; I=cv2.imread(f) if os.path.exists(f) else None; I=np.full((168,134,3),200,np.uint8) if I is None else cv2.resize(I,(134,min(200,int(I.shape[0]*134/I.shape[1]))),interpolation=cv2.INTER_AREA)[:200]
    H=200 if k in('close','her') else 168; I=cv2.copyMakeBorder(I[:H],0,H-min(H,I.shape[0]),0,2,cv2.BORDER_CONSTANT,value=(150,150,150)); cv2.putText(I,str(i),(3,12),0,.36,(0,0,255),1); T.append(I)
while len(T)%n: T.append(np.full_like(T[0],150))
cv2.imwrite(o,np.vstack([np.hstack(T[q:q+n]) for q in range(0,len(T),n)]),[1,92])
