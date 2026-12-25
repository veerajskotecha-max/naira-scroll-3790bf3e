import sys; sys.path.insert(0,'S/trial/py')
import cv2, numpy as np
from scipy import ndimage as nd
def matte(path, size=900):
    """what stands in front of the wall: the block and the piece on it"""
    im=cv2.imread(path); h0,w0=im.shape[:2]; h=round(size*h0/w0); im=cv2.resize(im,(size,h),interpolation=cv2.INTER_AREA)
    lab=cv2.cvtColor(im,cv2.COLOR_BGR2LAB).astype(np.float32); s=cv2.GaussianBlur(lab,(0,0),2.2)
    gx=cv2.Sobel(s,cv2.CV_32F,1,0,ksize=3); gy=cv2.Sobel(s,cv2.CV_32F,0,1,ksize=3); g=np.sqrt((gx**2+gy**2).sum(axis=2))
    # the wall: reachable from the top edge through places where nothing changes quickly
    best=None
    for t in (7,9,11,13,16,20):
        flat=g<t; lb,n=nd.label(flat); ids=set(np.unique(lb[2,:]))-{0}; wall=np.isin(lb,list(ids)); share=wall.mean()
        low=wall[int(h*.80):,:].mean()
        if low<.02 and share>.12: best=(t,wall)
    return im,g,best
if __name__=='__main__':
    out=[]
    for n in sys.argv[1:]:
        im,g,b=matte(f'hi/{n}.jpg'); 
        if b is None: print(n,'none'); continue
        t,wall=b; v=im.copy(); v[wall]=(v[wall]*.35+np.array([255,120,0])*.65).astype(np.uint8); out.append(cv2.resize(v,(330,round(330*v.shape[0]/v.shape[1])))); print(n,t,round(wall.mean(),3))
    H=max(o.shape[0] for o in out); s=np.full((H*((len(out)+4)//5),5*334,3),255,np.uint8)
    for i,o in enumerate(out): y=(i//5)*H; x=(i%5)*334; s[y:y+o.shape[0],x:x+330]=o
    cv2.imwrite('mattes.jpg',s)
