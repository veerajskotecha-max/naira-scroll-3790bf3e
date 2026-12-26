"""The same change on the shop's photo and on the photo of her as it stands on the page (from its copy in keep/on, so it can be run again)."""
import os, shutil
import numpy as np, cv2
from PIL import Image
def fill(P,hole,shut):
    """the hole filled from what lies round it, evenly and without a line in its middle (the picture there is as level as its border allows); nothing is taken from what is shut"""
    from scipy.sparse import csr_matrix, diags; from scipy.sparse.linalg import spsolve
    hole=hole>0; shut=(shut>0)&~hole
    # a speck of it that lies wholly inside what is shut has nothing round it to be filled from: it stays as it is
    n0,lab=cv2.connectedComponents(hole.astype(np.uint8),connectivity=4); free=(~hole&~shut).astype(np.uint8); near=cv2.dilate(free,np.array([[0,1,0],[1,1,1],[0,1,0]],np.uint8))>0; has=np.zeros(n0,bool); has[np.unique(lab[near&hole])]=True; hole=hole&has[lab]
    if not hole.any(): return P.astype(np.float32)
    ok=(~hole&~shut).astype(np.float32); Q=P.astype(np.float32); W=cv2.GaussianBlur(ok,(0,0),2.); Q=cv2.GaussianBlur(Q*ok[...,None],(0,0),2.)/np.maximum(W,1e-3)[...,None]
    n=np.full(hole.shape,-1); ys,xs=np.where(hole); n[ys,xs]=np.arange(len(ys)); d=np.zeros(len(ys)); r=np.zeros((len(ys),3)); I,J=[],[]
    for dy,dx in ((0,1),(0,-1),(1,0),(-1,0)):
        y,x=ys+dy,xs+dx; inn=(y>=0)&(x>=0)&(y<hole.shape[0])&(x<hole.shape[1]); i=np.where(inn)[0]; y,x=y[i],x[i]; free=~shut[y,x]; i,y,x=i[free],y[free],x[free]; d[i]+=1; q=n[y,x]; I.append(i[q>=0]); J.append(q[q>=0]); b=q<0; r[i[b]]+=Q[y[b],x[b]]
    I,J=np.concatenate(I),np.concatenate(J); A=diags(np.maximum(d,1e-6))-csr_matrix((np.ones(len(I)),(I,J)),shape=(len(ys),)*2); out=P.astype(np.float32).copy(); out[ys,xs]=np.stack([spsolve(A.tocsc(),r[:,c]) for c in range(3)],1); return out.clip(0,255)
def save(k,treat,mask,box):
    I=np.asarray(Image.open(f'hi/full_{k}-worn.jpg').convert('RGB')); h,w=I.shape[:2]; T=treat(I); x0,y0,x1,y1=[int(v) for v in box]; d=np.abs(T.astype(int)-I).max(2); edge=max(d[y0,x0:x1].max() if y0>4 else 0,d[y1-1,x0:x1].max() if y1<h-4 else 0,d[y0:y1,x0].max() if x0>4 else 0,d[y0:y1,x1-1].max() if x1<w-4 else 0); print(k,'at the edge of the changed part the photo differs by at most',edge,'of 255'); assert edge<=12,'a seam'
    Image.fromarray(T).save(f'hi/true_{k}.jpg',quality=96,subsampling=0); Image.fromarray(mask).save(f'cut/{k}-true-mask.png')
    os.makedirs('keep/on',exist_ok=True); f,page=f'keep/on/{k}-on.webp',f'app3/public/p/{k}-on.webp'
    if not os.path.exists(f): shutil.copy(f'keep/v7/p/{k}-on.webp' if os.path.exists(f'keep/v7/p/{k}-on.webp') else page,f)
    O=Image.open(f).convert('RGB'); r=O.width/w; assert abs(O.height/h-r)<.004,('another framing',O.size,(w,h))
    N=Image.fromarray(treat(np.asarray(O.resize((w,h),Image.LANCZOS)))).resize(O.size,Image.LANCZOS); b=[int(np.ceil(box[0]*r)),int(np.ceil(box[1]*r)),int(box[2]*r),int(box[3]*r)]; O.paste(N.crop(b),b[:2]); O.save(page,'WEBP',quality=88,method=6); print(k,'done; on the page',O.size)
