"""A photo of a piece on its beige set -> the same photo on white, with the shadow it throws. The outline comes from cut/m (cut/cut.mjs).
   python3 white2.py <out dir> <handle:c|w> ... | all"""
import sys, json, os; sys.path.insert(0,'../trial/py')
import numpy as np, cv2
from PIL import Image
S='S/'; R=json.load(open(S+'all/roles.json')); step=lambda x: (lambda t: t*t*(3-2*t))(np.clip(x,0,1))
# taken off a block or a cloth: only the shadow right beside them, or the edges of the block come with it
NEAR=dict.fromkeys('petite-pearl-chain pearl-heart-layered-necklace pearl-reverie-bracelet baroque-pearl-lariat lumiere-oval-necklace pearl-cradle-hoops marquise-riviere-necklace molten-solitaire-pendant lumiere-oval-solitaire-pendant round-solitaire-pendant seven-stone-station-necklace teardrop-lariat toggle-link-chain torsade-pearl-cuff baroque-shell-bracelet verdant-drop-earrings tri-row-baguette-hoops solitaire-drop-huggies'.split(),30)
# clear stones in silver that have caught the blue of the room
VIO=float(os.environ.get("VIO",".6"))
GREY={'cushion-halo-ring':.3,'whisper-pave-band':.25}
def alpha(k,r,shape):
    for d in('fix','m','t'):
        f=S+f'all/cut/{d}/{k}-{r}.png'
        if os.path.exists(f): break
    else: return None
    a=np.asarray(Image.open(f).convert('RGBA'))[...,3].astype(np.float32)/255
    if a.shape!=shape: a=cv2.resize(a,(shape[1],shape[0]),interpolation=cv2.INTER_AREA)
    return a
def solid(a):
    """the piece, without what only looks a little like one"""
    core=(a>.55).astype(np.uint8); n,lab,st,_=cv2.connectedComponentsWithStats(core); 
    if n<2: return a
    big=st[1:,4].max(); keep=np.zeros_like(core)
    for i in range(1,n):
        if st[i,4]>max(.012*big,120): keep[lab==i]=1
    near=cv2.dilate(keep,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25))); return a*near
def fill(F,hole):
    def go(F,H,it):
        if min(H.shape)<12 or not H.any(): return F
        h,w=H.shape; free=(~H).astype(np.float32); W=cv2.resize(free,(w//2,h//2),interpolation=cv2.INTER_AREA); F2=cv2.resize(F*free[...,None],(w//2,h//2),interpolation=cv2.INTER_AREA); H2=W<.5; F2=F2/np.maximum(W,1e-3)[...,None]; F2[H2]=0
        s=go(F2,H2,it); F=F.copy(); F[H]=cv2.resize(s,(w,h),interpolation=cv2.INTER_LINEAR)[H]
        for _ in range(it): F[H]=cv2.blur(F,(3,3),borderType=cv2.BORDER_REPLICATE)[H]
        return F
    return go(F,hole,20)
def white(I,a,reach=70,gain=None):
    F=I.astype(np.float32)/255; a=solid(a); on=a>.06; h,w=on.shape
    dist=cv2.distanceTransform((~on).astype(np.uint8),cv2.DIST_L2,5); near=dist<reach*.8
    B=cv2.GaussianBlur(fill(F,near),(0,0),5); L=lambda x: x.mean(2)
    far=(dist>60); far=far if far.mean()>.03 else dist>15; med=np.median(F[far],axis=0).astype(np.float32) if far.any() else np.array([.8,.86,.92],np.float32); lum=float(med.mean())
    # the piece: the colour of the set taken off, as light as the set is turned to white, nothing burnt out
    g=gain or .94/np.clip(lum,.70,.94); p=F*(lum/med)**.75*g; top=p.max(2,keepdims=True); p=p*np.where(top>.84,(.84+.155*(1-np.exp(-(top-.84)/.17)))/np.maximum(top,1e-3),1)
    # a light on gold or silver stays warm or white, it never turns blue with the set
    q=p.copy(); r=q[...,2]; Z=cv2.GaussianBlur(F,(0,0),2.2); of=lambda c: step((Z[...,c]/np.maximum(Z[...,2],.02)-1.0)/.15)
    t=of(1); q[...,1]=np.minimum(q[...,1],r)*(1-t)+q[...,1]*t; vio=(Z[...,0]/np.maximum(Z[...,1],.02))/float(med[0]/max(med[1],.02)); t=np.maximum(of(0),VIO*step((vio-1.07)/.12)); q[...,0]=np.minimum(q[...,0],q[...,1]*.995)*(1-t)+q[...,0]*t; p=np.clip(q*(p.max(2)/np.maximum(q.max(2),1e-3))[...,None],0,1)
    # beside it: its shadow and nothing else. Darker than the ground beside it, soft, and gone a little further off; under it more than over it
    s=np.clip(L(F)/np.maximum(L(B),.05),0,1); s=cv2.GaussianBlur(s,(0,0),1.6); ys=np.where(on.any(1))[0]; foot=ys.max() if len(ys) else h; yy=np.mgrid[0:h,0:w][0]
    out=1-step((dist-4)/(reach-4)); sh=1-(1-s)*out*.8; shade=1-(1-sh)[...,None]*np.array([.93,.97,1.],np.float32)
    # an edge as sharp as the photo, without a rim of the ground
    # what the outline is unsure of (a pale pearl, a band out of focus) belongs to the piece where its colour is not that of the ground: a shadow has the colour of the ground
    lab=lambda x: cv2.cvtColor(np.clip(x,0,1).astype(np.float32),cv2.COLOR_BGR2LAB); u,v=cv2.GaussianBlur(lab(F),(0,0),1.5),lab(B); c=np.hypot(u[...,1]-v[...,1],u[...,2]-v[...,2]); light=u[...,0]-v[...,0]
    more=step((a-.06)/.12)*np.maximum(step((c-7)/6),step((light-5)/5)); more=cv2.GaussianBlur(cv2.morphologyEx(more,cv2.MORPH_CLOSE,np.ones((9,9))),(0,0),1.)
    e=np.maximum(np.clip((a-.32)/.5,0,1),more)[...,None]; o=p*e+shade*(1-e); o[(dist>=reach)]=1
    # what the photo cuts off goes out softly
    return (np.clip(o,0,1)*255).round().astype(np.uint8),a
def one(x):
    out,q=x; cv2.setNumThreads(1); k,r=q.split(':')
    if R[k][r] is None: return
    I=cv2.imread(S+f'stones/all/{k}__{R[k][r]}.jpg'); a=alpha(k,r,I.shape[:2])
    if a is None: return q
    g=GREY.get(k)
    o,a=white(I,a,NEAR.get(k,70) if r=='w' else 70,1.03 if k=='baroque-shell-bracelet' and r=='w' else None)
    if g: y=o.astype(np.float32); m=y.mean(2,keepdims=True); o=(m+(y-m)*g).round().clip(0,255).astype(np.uint8)
    cv2.imwrite(f'{out}/{k}-{r}.png',o); cv2.imwrite(f'{out}/{k}-{r}-a.png',(a*255).astype(np.uint8))
if __name__=='__main__':
    from multiprocessing import Pool
    out=sys.argv[1]; os.makedirs(out,exist_ok=True); A=sys.argv[2:]
    if A[0]=='all': A=[f'{k}:{r}' for r in 'wc' for k in R if not(r=='c' and R[k]['c']==R[k]['w'])]; A=[q for q in A if not os.path.exists(f"{out}/{q.replace(':','-')}.png")]
    with Pool(int(os.environ.get("N",3))) as P: miss=[q for q in P.imap_unordered(one,[(out,q) for q in A],chunksize=2) if q]
    print('no outline yet:',len(miss),miss[:4])
