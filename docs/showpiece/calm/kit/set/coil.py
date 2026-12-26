"""The Triple Coil bangle with its turns side by side, as on the piece itself (the shop: 4 mm wire, 12 mm where the ends overlap). In the shop's photo of her its three turns stand 19 mm apart: here the upper
one and the lower one, each with its own cap, come up to the middle one; the skin beside them closes up. Nothing is drawn.
   PYTHONPATH=py:set python3 set/coil.py      hi/true_triple-coil-wrap-bangle.jpg  cut/triple-coil-wrap-bangle-true-mask.png"""
import sys, os; sys.path[:0]=['py','set']
import numpy as np, cv2
from PIL import Image
from band import Band
K='triple-coil-wrap-bangle'
# read off r11/flat.py, in dots of the photo: along the band, then the edges of the three turns across it (upper: from, to; middle; lower)
AT =[-140,-125,-112,-100, -75, -50, -30,  -4,   0,  25,  50,  75, 100, 125, 145]
UT =[ -20, -20, -21, -23, -27, -32, -36, -38, -38, -40, -42, -44, -46, -46, -46]      # the upper turn, up to its cap (which ends at -4)
UB =[  -4,  -4,  -5,  -6,-8.5, -14, -19, -13, -13, -15, -20, -22, -24, -24, -24]
MT =[  -2,  -2,  -1,   0,  -1,  -4,  -8, -13, -14, -16, -19, -21, -23, -23, -23]
MB =[  17,  17,  17,  16,  14,  12, 9.5,   2,   1,  -2,  -4,  -5,-5.5,  -5,  -5]
LT =[  26,  26,  26,  25,  22,  15,  22,  14,13.5,   9, 5.5,   2,  -2,  -3,  -3]
LB =[  44,  44,  44,  44,  44,  40,  36,  30,  28,  25,  22,  19,  17,  16,  16]
UP =[   1,   2,   4,   5, 6.5, 8.5,   9,   9,   8,   0,   0,   0,   0,   0,   0]       # so far the upper one comes down,
LOW=[   0,   0,   0,   0,   0,   9,  10,  10,  10,   9,   7,   5, 2.5,   1,   0]       # and so far the lower one comes up
def make():
    I=np.asarray(Image.open(f'hi/full_{K}-worn.jpg').convert('RGB')); h,w=I.shape[:2]; M=np.asarray(Image.open(f'cut/{K}-mask.png').convert('L').resize((w,h),Image.LANCZOS)); b=Band(M.astype(np.float32)/255)
    ys,xs=np.where(M>40); r=110; x0,x1,y0,y1=max(0,xs.min()-r),min(w,xs.max()+r),max(0,ys.min()-r),min(h,ys.max()+r); z=3
    X,Y=np.meshgrid((np.arange((x1-x0)*z)+.5)/z-.5+x0,(np.arange((y1-y0)*z)+.5)/z-.5+y0); u,v=b.uv(X,Y); f=lambda q: np.interp(u,AT,q).astype(np.float32)
    ut,ub,mt,mb,lt,lb,up,low=map(f,(UT,UB,MT,MB,LT,LB,UP,LOW)); far=96.
    lt=np.maximum(lt,mb+.5); ub=np.minimum(ub,mt-.5)
    # the caps are one piece each: they move as they are
    old=np.stack([np.full_like(u,-far),ut-3,ub+1,mt,mb,lt-1,lb+3,np.full_like(u,far)]); new=old.copy(); new[1]+=up; new[2]+=up; new[5]-=low; new[6]-=low
    new[2]=np.minimum(new[2],new[3]-.4); new[5]=np.maximum(new[5],new[4]+.4)
    mid=(mt+mb)/2; new[1:7]=mid+.91*(new[1:7]-mid)      # and all three a little thinner: the wire is 4 mm, not 4.3
    vs=v.copy()
    for a in range(7):
        on=(v>=new[a])&(v<new[a+1]); t=(v-new[a])/np.maximum(new[a+1]-new[a],1e-3); vs=np.where(on,old[a]+t*(old[a+1]-old[a]),vs)
    fade=lambda t: (lambda t: t*t*(3-2*t))(np.clip(t,0,1)); D=88.; vs=v+(vs-v)*fade((u-(AT[0]-D))/D)*fade((AT[-1]+D-u)/D)      # beyond the wire's ends less and less
    x_,y_=b.xy(u,v); xa,ya=b.xy(u,vs); xa,ya=xa+(X-x_).astype(np.float32),ya+(Y-y_).astype(np.float32)
    def through(P):
        P=P.astype(np.float32); o=cv2.remap(P,xa,ya,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).reshape(*u.shape,-1); return cv2.resize(o,(x1-x0,y1-y0),interpolation=cv2.INTER_AREA).reshape(y1-y0,x1-x0,-1).clip(0,255)
    def treat(P): out=P.copy(); out[y0:y1,x0:x1]=through(P).round().astype(np.uint8); return out
    mask=M.copy(); mask[y0:y1,x0:x1]=through(M)[...,0].round().astype(np.uint8)
    # a thread of light at the wire's end, where it goes behind her wrist: not a part of it
    e=lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n)); o=cv2.morphologyEx((mask>90).astype(np.uint8),cv2.MORPH_OPEN,e(9)); n1,lab,st,_=cv2.connectedComponentsWithStats(o); keep=cv2.dilate((lab==1+st[1:,4].argmax()).astype(np.uint8),e(5)); mask[keep==0]=0
    return treat,mask,(x0+4,y0+4,x1-4,y1-4)
if __name__=='__main__':
    from onto import save
    save(K,*make())
