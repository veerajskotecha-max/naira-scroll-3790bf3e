import cv2,numpy as np,sys,json
from multiprocessing import Pool
A=sys.argv[2:]; out=sys.argv[1]; sys.argv=['x']
from her import *; import slip2
def first(F):
    h,w=F.shape[:2]; HSV=cv2.cvtColor(F,cv2.COLOR_BGR2HSV); H,Sx,V=[HSV[...,i] for i in range(3)]; L=cv2.cvtColor(F,cv2.COLOR_BGR2LAB); chroma=np.hypot(L[...,1],L[...,2]); hue=np.degrees(np.arctan2(L[...,2],L[...,1]))
    slip=(hue>50)&(((chroma>47)&(Sx>.68))|((Sx>.84)&(V>.2)&(chroma>30))|((chroma>43)&(L[...,0]>66)&(hue>66))); slip=cv2.morphologyEx(slip.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((5,5)));return big(slip,max(300,h*w*.0005))
def one(q):
    cv2.setNumThreads(1); h,i=q.split(':'); I=cv2.imread(f'../stones/all/{h}__{i}.jpg')
    if I is None: return np.zeros((330,496,3),np.uint8)
    F=I.astype(np.float32)/255; f=first(F); s=slip2.find(F,f) if f.sum()>300 else None; o=I.copy()
    if s is not None: o[s]=(o[s]*.25+np.array([255,0,255])*.75).astype(np.uint8)
    k=min(245/I.shape[1],330/I.shape[0]); t=np.hstack([cv2.resize(x,None,fx=k,fy=k,interpolation=cv2.INTER_AREA) for x in(I,o)]); t=cv2.copyMakeBorder(t,0,330-t.shape[0],0,496-t.shape[1],cv2.BORDER_CONSTANT); cv2.putText(t,h[:40],(3,326),0,.42,(0,255,255),1); return t
if __name__=='__main__':
    with Pool(4) as P: r=P.map(one,A,chunksize=2)
    n=4
    while len(r)%n: r.append(np.zeros_like(r[0]))
    cv2.imwrite(out,np.vstack([np.hstack(r[i:i+n]) for i in range(0,len(r),n)]))
