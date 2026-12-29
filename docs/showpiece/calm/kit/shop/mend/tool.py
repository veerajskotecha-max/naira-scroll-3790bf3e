"""Repairing her photographs by hand-given areas. All coordinates are pixels of the shop's present picture (usually 900 wide).
  I=pic(file)            the shop's present picture, float BGR 0..255
  A=orig(file)           the shop's own first photo, laid exactly under it (her slip is still orange there), same size
  area(I,P,soft)         a filled outline as a soft mask 0..1
  ivory(I,A)             the whole photo as white cloth would look, with the folds of A, in the shade of cloth this picture already has
  skin(I,A,m)            A in the skin tone I has round the mask m
  put(I,X,m)             X where m is 1
  show(name,[I,J,...],box,scale)   enlarged cuts side by side -> look/<name>.png"""
import sys,json,os; S='S/'; sys.path.insert(0,S+'trial/py')
import cv2,numpy as np
AL=json.load(open(S+'mend/align.json')); J=S+'quick/public/assets/j/'
step=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def pic(f): return cv2.imread(J+f).astype(np.float32)
def orig(f):
    g,a,b,tx,ty,n=AL[f]; O=cv2.imread(S+'stones/all/'+g); h,w=cv2.imread(J+f).shape[:2]; s=(a*a+b*b)**.5
    if s<.8: O=cv2.GaussianBlur(O,(0,0),.45/s)
    return cv2.warpAffine(O,np.float32([[a,-b,tx],[b,a,ty]]),(w,h),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
def area(I,P,soft=1.2):
    m=np.zeros(I.shape[:2],np.uint8); P=P if isinstance(P[0][0],(list,tuple)) else [P]
    for p in P: cv2.fillPoly(m,[np.round(np.array(p,np.float64)*16).astype(np.int32)],255,cv2.LINE_AA,4)
    m=m.astype(np.float32)/255; return cv2.GaussianBlur(m,(0,0),soft) if soft else m
def lab(I): return cv2.cvtColor((I/255).astype(np.float32),cv2.COLOR_BGR2LAB)
def colourful(A,lo=44,hi=54,hue=(50,64)):
    """0..1: how surely this is the orange slip (more yellow and fuller than any skin)"""
    L=lab(A); c=np.hypot(L[...,1],L[...,2]); h=np.degrees(np.arctan2(L[...,2],L[...,1])); return step(c,lo,hi)*step(h,*hue)
def white_there(I):
    """what is white cloth in the present picture"""
    L=lab(I); return (np.hypot(L[...,1],L[...,2])<11)&(L[...,0]>35)
def ivory(I,A,ref=None):
    c=colourful(A)>.8; w=c&white_there(I); R=A[...,2]
    if w.sum()>400:            # the same relation between orange and white the rest of the slip has here
        x=R[w]; y=I[...,2][w]; q=np.quantile(x,np.linspace(.02,.98,25)); v=np.array([np.median(y[(x>=a-4)&(x<=a+4)]) if ((x>=a-4)&(x<=a+4)).sum()>5 else np.nan for a in q]); ok=~np.isnan(v); q,v=q[ok],np.maximum.accumulate(v[ok]); r=np.interp(R,np.r_[0,q,255],np.r_[0,v,max(v[-1],min(246,v[-1]+(255-q[-1])*.6))])
        t=np.median(I[w]/np.maximum(I[w].max(1,keepdims=True),1),0)
    else: t0=ref or np.percentile(R[c],88) if c.any() else 200; r=.93*np.power(np.clip(R/t0,0,1.08),.86)*255; t=np.array([.955,.98,.992])
    return np.clip(r,0,246)[...,None]*t.astype(np.float32)
def skin(I,A,m,wide=31):
    """A brought to the tone the skin round m has in I"""
    M=(m>.02).astype(np.uint8); ring=(cv2.dilate(M,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(wide,wide)))>0)&(M==0); a,b=lab(A),lab(I); c=np.hypot(b[...,1],b[...,2]); ok=ring&(c>14)&(c<46)&(b[...,0]>18)&(np.hypot(a[...,1],a[...,2])<50)&(np.abs(a[...,0]-b[...,0])<22)
    if ok.sum()<40: return A
    g=np.array([np.median(I[ok][:,k]/np.maximum(A[ok][:,k],4)) for k in range(3)],np.float32); return np.clip(A*g,0,255)
def put(I,X,m): m=m[...,None] if m.ndim==2 else m; return I*(1-m)+X*m
def show(name,L,box,scale=3,cols=None):
    x0,y0,x1,y1=box; cut=[cv2.resize(np.clip(i[y0:y1,x0:x1],0,255).astype(np.uint8),None,fx=scale,fy=scale,interpolation=cv2.INTER_CUBIC) for i in L]; cols=cols or len(cut); gap=np.full((cut[0].shape[0],8,3),70,np.uint8); rows=[]
    for r in range(0,len(cut),cols): q=cut[r:r+cols]+[np.full_like(cut[0],70)]*(cols-len(cut[r:r+cols])); rows.append(np.hstack([v for c in q for v in(c,gap)][:-1]))
    os.makedirs('look',exist_ok=True); cv2.imwrite(f'look/{name}.png',np.vstack(rows))
def save(folder,f,J_): os.makedirs(folder,exist_ok=True); cv2.imwrite(f'{folder}/{f[:-5]}.png',np.clip(J_,0,255).round().astype(np.uint8))
