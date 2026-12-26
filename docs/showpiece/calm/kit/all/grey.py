"""Where did a photo of her lose colour that was no slip? Thin parts that went from gold to grey, away from the thick of the slip."""
import sys,os,glob; sys.path.insert(0,'../trial/py')
import numpy as np,cv2
from multiprocessing import Pool
S='S/'
def one(f):
    cv2.setNumThreads(1); b=os.path.basename(f)[:-4]; h,i=b.rsplit('-',1); I=cv2.imread(S+f'stones/all/{h}__{i}.jpg'); O=cv2.imread(f)
    if I is None: return b,None
    if O.shape!=I.shape: O=cv2.resize(O,I.shape[1::-1])
    ch=lambda x:(lambda L:np.hypot(L[...,1],L[...,2]))(cv2.cvtColor(x.astype(np.float32)/255,cv2.COLOR_BGR2LAB))
    lost=((ch(I)>32)&(ch(O)<ch(I)*.45)).astype(np.uint8); w=I.shape[1]; d=cv2.distanceTransform(lost,cv2.DIST_L2,3); thick=d>w*.022
    c,lab,s,_=cv2.connectedComponentsWithStats(cv2.dilate(lost,np.ones((3,3)))); has=np.bincount(lab[thick],None,c)>0
    bad=np.zeros_like(lost)
    for k in range(1,c):
        x,y,ww,hh,a=s[k]
        if not has[k] and a>w*w*.00012: bad[(lab==k)&(lost>0)]=1
    return b,(int(bad.sum()/w/w*1e5),I,O,bad)
fs=sorted(glob.glob('hs/*.png'))
with Pool(4) as P: R=[(b,r) for b,r in P.imap(one,fs,chunksize=4) if r and r[0]>12]
R.sort(key=lambda r:-r[1][0]); print(len(fs),len(R),[(b,r[0]) for b,r in R])
W=260; rows=[]
for b,(n,I,O,bad) in R[:40]:
    k=W/I.shape[1]; M=I.copy(); M[bad>0]=(255,0,255); t=np.hstack([cv2.resize(x,(W,round(I.shape[0]*k)))[:325] for x in(I,O,M)]); t=cv2.copyMakeBorder(t,0,max(0,325-t.shape[0]),0,6,cv2.BORDER_CONSTANT); cv2.putText(t,f'{b} {n}',(4,14),0,.45,(0,0,255),1); rows.append(t)
while len(rows)%3: rows.append(np.zeros_like(rows[0]))
if rows: cv2.imwrite('grey.jpg',np.vstack([np.hstack(rows[i:i+3]) for i in range(0,len(rows),3)]))
