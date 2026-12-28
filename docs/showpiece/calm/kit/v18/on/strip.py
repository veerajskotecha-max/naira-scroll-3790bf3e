"""One picture of a sheet replaced, the others as they are.  put('p/s-063.webp#0,.89556,5.92222', picture)"""
import cv2,numpy as np,os,shutil
def put(ref,J,q=93):
    f,part=ref.split('#'); f='app3/public/'+f; keep='q/keep-s/'+os.path.basename(f)
    if not os.path.exists(keep): shutil.copy(f,keep)
    I=cv2.imread(f,-1); h,w=I.shape[:2]; n=[float(v) for v in part.split(',')]; assert len(n)==3; y0,y1=round(n[0]*w),round((n[0]+n[1])*w); assert J.shape[1]==w and J.shape[0]==y1-y0,(J.shape,w,y1-y0); I=I[...,:3].copy(); I[y0:y1]=J; cv2.imwrite(f,I,[cv2.IMWRITE_WEBP_QUALITY,q]); print(ref,os.path.getsize(f)//1024,'KB, was',os.path.getsize(keep)//1024)
def fit(J,w,h,x='mid',y='mid'):
    """white all round, as large as it fits"""
    s=min(w/J.shape[1],h/J.shape[0]); K=cv2.resize(J,(round(J.shape[1]*s),round(J.shape[0]*s)),interpolation=cv2.INTER_AREA if s<1 else cv2.INTER_CUBIC); O=np.full((h,w,3),255,np.uint8); a=dict(left=0,mid=(w-K.shape[1])//2,right=w-K.shape[1])[x]; b=dict(top=0,mid=(h-K.shape[0])//2,low=h-K.shape[0])[y]; O[b:b+K.shape[0],a:a+K.shape[1]]=K; return O
