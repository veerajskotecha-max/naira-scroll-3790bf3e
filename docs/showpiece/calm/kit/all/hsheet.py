import cv2,numpy as np,sys
d,out,k0=sys.argv[1],sys.argv[2],int(sys.argv[3]); r=[]
for q in sys.argv[4:]:
    h,i=q.split(':'); I=cv2.imread(f'../stones/all/{h}__{i}.jpg'); O=cv2.imread(f'{d}/{h}-{i}.png')
    if O is None: print('none',q); continue
    k=min(k0/I.shape[1],k0*1.34/I.shape[0]); W,H=k0*2+6,int(k0*1.34); t=np.hstack([cv2.resize(x,None,fx=k,fy=k,interpolation=cv2.INTER_AREA) for x in(I,O)])[:H,:W-1]; t=cv2.copyMakeBorder(t,0,H-t.shape[0],0,W-t.shape[1],cv2.BORDER_CONSTANT); cv2.putText(t,h[:40],(3,H-4),0,.42,(0,0,255),1); r.append(t)
n=int(sys.argv[3])<300 and 4 or 2
while len(r)%n: r.append(np.zeros_like(r[0]))
cv2.imwrite(out,np.vstack([np.hstack(r[i:i+n]) for i in range(0,len(r),n)]))
