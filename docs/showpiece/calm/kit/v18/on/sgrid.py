"""PYTHONPATH=py python3 on/sgrid.py <out> <per row> <size> <handle~photo@x0,y0,x1,y1> ...   parts of the shop's full photos, with a scale in thousandths of the photo's width"""
import cv2,sys,numpy as np
out,N,Z=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); T=[]
for a in sys.argv[4:]:
    k,b=a.split('@'); I=cv2.imread(f'on/full/{k}.jpg'); U=I.shape[1]/1000; x0,y0,x1,y1=[float(v) for v in b.split(',')]; f=Z/max(x1-x0,y1-y0); C=I[int(y0*U):int(y1*U),int(x0*U):int(x1*U)]; C=cv2.resize(C,(int((x1-x0)*f),int((y1-y0)*f)),interpolation=cv2.INTER_AREA if f<U else cv2.INTER_CUBIC); st=20 if max(x1-x0,y1-y0)<=330 else 50; st=10 if max(x1-x0,y1-y0)<=170 else st
    for x in range(int(np.ceil(x0/st)*st),int(x1),st): p=int((x-x0)*f); cv2.line(C,(p,0),(p,6),(0,0,255),1); cv2.putText(C,str(x),(p+2,14),0,.32,(0,0,255),1,16)
    for y in range(int(np.ceil(y0/st)*st),int(y1),st): p=int((y-y0)*f); cv2.line(C,(0,p),(6,p),(0,0,255),1); cv2.putText(C,str(y),(8,p+4),0,.32,(0,0,255),1,16)
    B=np.full((Z+16,Z,3),255,np.uint8); B[16:16+C.shape[0],:C.shape[1]]=C[:Z,:Z]; cv2.putText(B,f'{k}  {I.shape[1]}',(2,11),0,.38,(160,0,0),1,16); T.append(B)
while len(T)%N: T.append(np.full_like(T[0],255))
cv2.imwrite(out,np.vstack([np.hstack(T[i:i+N]) for i in range(0,len(T),N)]),[1,92]); print(out)
