"""The facets of a close-up: where one ends and the next begins is read from the photograph itself."""
import sys; sys.path.insert(0,'S/trial/py')
import cv2, numpy as np
from PIL import Image
from scipy import ndimage as nd
P='S/trial/app2/public/p/'
def load(key,w=1288):
    im=Image.open(P+key+'-jewel.webp').convert('RGBA'); a=np.asarray(im).astype(np.float32)/255
    rgb,al=a[...,:3],a[...,3]
    return rgb,al
def segments(rgb,al,soft=5,h=.012,least=40):
    bgr=(rgb[...,::-1]*255).astype(np.uint8)
    s=cv2.bilateralFilter(bgr,soft,28,soft); s=cv2.bilateralFilter(s,soft,28,soft)
    lab=cv2.cvtColor(s.astype(np.float32)/255,cv2.COLOR_BGR2Lab)
    g=np.zeros(al.shape,np.float32)
    for c,k in zip(range(3),(1,.6,.6)):
        gx=cv2.Scharr(lab[...,c],cv2.CV_32F,1,0); gy=cv2.Scharr(lab[...,c],cv2.CV_32F,0,1); g+=k*np.hypot(gx,gy)
    g/=100*16
    g=cv2.GaussianBlur(g,(0,0),1.1)
    # one marker for every quiet place: a minimum at least h deep
    from numpy import minimum
    low=reconstruct(g+h,g)
    mark=(low-g)>h*.98
    lab_,n=nd.label(mark&(al>.5))
    m=lab_.astype(np.int32); m[al<=.5]=0
    # watershed on the 8 bit gradient
    out=(al<=.4)
    m2=m.copy(); m2[out]=n+1
    gg=np.clip(g/np.quantile(g[al>.5],.995)*255,0,255).astype(np.uint8)
    cv2.watershed(cv2.merge([gg]*3),m2)
    m2[m2==n+1]=0; m2[m2<0]=0
    # fill the lines between
    idx=nd.distance_transform_edt(m2==0,return_distances=False,return_indices=True)
    m2=m2[tuple(idx)]; m2[al<=.4]=0
    # straighter edges: a dot takes the facet that most of its neighbours belong to
    k=m2.max()+1; rs=np.random.RandomState(5).permutation(k)+1; back=np.zeros(k+1,np.int32); back[rs]=np.arange(k); q=rs[m2].astype(np.float32)
    for _ in range(5): q=cv2.medianBlur(q,5)
    m2=back[q.astype(np.int32)]; m2[al<=.4]=0
    return m2,n,g
def reconstruct(seed,mask,it=400):
    """Grey reconstruction by erosion (seed over mask)."""
    k=np.ones((3,3),np.uint8); cur=seed
    for _ in range(it):
        nx=np.maximum(cv2.erode(cur,k),mask)
        if np.array_equal(nx,cur): break
        cur=nx
    return cur
if __name__=='__main__':
    key=sys.argv[1]; box=[float(x) for x in sys.argv[2].split(',')] if len(sys.argv)>2 else [0,0,1,1]
    rgb,al=load(key); m,n,g=segments(rgb,al,h=float(sys.argv[3]) if len(sys.argv)>3 else .012)
    print(key,rgb.shape,n,'segments')
    rs=np.random.RandomState(3); col=rs.rand(n+2,3); col[0]=1
    seg=col[m]
    H,W=al.shape; x0,y0,x1,y1=int(box[0]*W),int(box[1]*H),int(box[2]*W),int(box[3]*H)
    pic=rgb*al[...,None]+(1-al[...,None])
    out=np.hstack([pic[y0:y1,x0:x1],seg[y0:y1,x0:x1]*al[y0:y1,x0:x1,None]+(1-al[y0:y1,x0:x1,None])])
    im=Image.fromarray((np.clip(out,0,1)*255).astype(np.uint8)); k=min(1,1900/im.width) if im.width>1900 else max(1,1500/im.width)
    im.resize((int(im.width*k),int(im.height*k)),Image.LANCZOS).save(f'seg-{key}.jpg',quality=90)
