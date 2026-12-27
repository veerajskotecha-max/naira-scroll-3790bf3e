"""
Pieces whose outline had lost a part that is out of focus (the band of a solitaire ring, the back of a bangle): what is plainly gold and hangs together with the piece belongs to it,
and the soft edge is worked out by a matting model that runs here. Then white2.py as for every other piece.
PYTHONPATH=py python3 r22/whole2.py try|write <k|r> …     try: q/whole2-<n>.jpg; write: all/w, the pictures before are kept in q/whole2-before/
"""
import cv2,numpy as np,json,os,sys,shutil
sys.path.insert(0,'../all'); import onnxruntime as ort
R=json.load(open('../all/roles.json')); A='../all/w/'; B='q/whole2-before/'; os.makedirs(B,exist_ok=True); s=lambda v,p,q:np.clip((v-p)/(q-p),0,1)
os.chdir('../all'); import white2 as W; os.chdir('../trial')
_s=None
def matte(I,tri):
    global _s
    if _s is None: o=ort.SessionOptions(); o.intra_op_num_threads=4; o.enable_cpu_mem_arena=False; _s=ort.InferenceSession('../models/vitmatte/model.onnx',o,providers=['CPUExecutionProvider'])
    h,w=tri.shape; H,W_=-(-h//32)*32,-(-w//32)*32; x=np.zeros((4,H,W_),np.float32); x[:3,:h,:w]=((I[:,:,::-1].astype(np.float32)/255-.5)/.5).transpose(2,0,1); x[3,:h,:w]=tri
    return _s.run(None,{_s.get_inputs()[0].name:x[None]})[0][0,0,:h,:w]
def lab(I): return cv2.cvtColor(I.astype(np.float32)/255,cv2.COLOR_BGR2LAB)
# only these have stones of a blue or violet of their own
COL='amethyst lilac blush pink violet prism clover-garland rouge navy aquarelle confetti garnet nazar aqua sapphire'.split()
# by hand: what does not belong to it (x0,y0,x1,y1 in shares), how golden, and how far from the outline it was looked for
T=json.load(open('r22/whole2.json')) if os.path.exists('r22/whole2.json') else {}
def outline(k,r,quick=False):
    O=cv2.imread(f'../stones/all/{k}__{R[k][r]}.jpg'); f=B+f'{k}-{r}-a.png'; a=cv2.imread(f if os.path.exists(f) else A+f'{k}-{r}-a.png',0); t=T.get(f'{k}|{r}',{})
    h,w=O.shape[:2]; a=cv2.resize(a,(w,h)) if a.shape!=(h,w) else a; u=max(h,w)/1000; L=cv2.GaussianBlur(lab(O),(0,0),1.2*u)
    d=cv2.distanceTransform((a<40).astype(np.uint8),cv2.DIST_L2,5); far=(d>45*u).astype(np.float32); q=8; fs=cv2.resize(far,(w//q,h//q),interpolation=cv2.INTER_AREA)
    # the ground, without anything as golden as the piece
    m=np.median(L[d>45*u],0); far*=((np.hypot(L[...,1]-m[1],L[...,2]-m[2])<11)); fs=cv2.resize(far,(w//q,h//q),interpolation=cv2.INTER_AREA); n=cv2.GaussianBlur(fs,(0,0),14)+1e-4
    G=[cv2.resize(cv2.GaussianBlur(cv2.resize(L[...,c]*far,(w//q,h//q),interpolation=cv2.INTER_AREA),(0,0),14)/n,(w,h)) for c in range(3)]
    ea,eb=L[...,1]-G[1],L[...,2]-G[2]; e=np.hypot(ea,eb); hue=np.degrees(np.arctan2(eb,ea)); hi=t.get('t',19); lo=hi*.62
    g=((e>lo)&(hue>45)&(hue<115)).astype(np.uint8); strong=(e>hi)&(hue>45)&(hue<115); g=cv2.morphologyEx(g,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
    old=(a>110).astype(np.uint8); col=((e>hi*.68)&~((hue>45)&(hue<115))&(cv2.dilate(g|old,np.ones((int(31*u)|1,)*2,np.uint8))>0)).astype(np.uint8) if t.get('stones',1) else 0*g; strong=strong|(col>0); g=g|col
    # what lies under the piece and is only warm is the light it throws on the ground
    if t.get('under',1):
        c=np.cumsum(old.astype(np.int32),0); v=int(95*u); above=(c-np.vstack([np.zeros((v,w),c.dtype),c[:-v]]))>0; below=(c[-1]-c)>0; g=g*(~(above&~below&(old==0))).astype(np.uint8); strong=strong&(g>0)
    if 'pts' in t:
        import importlib.util as il; S_=il.spec_from_file_location('sam','../models/sam.py'); M=il.module_from_spec(S_); S_.loader.exec_module(M); em=M.embed(f'{k}-{r}-w2',O)
        for P,Lb in t['pts']: z,_=M.mask(em,P,Lb); g=g|(z>0).astype(np.uint8); strong=strong|(z>0)
    n,ql,st,_=cv2.connectedComponentsWithStats(g|(a>150).astype(np.uint8)); keep=np.zeros((h,w),np.uint8); main=np.unique(ql[a>200])
    for j in range(1,n):
        c=ql==j
        if j in main or ((strong&c).sum()>t.get('least',500)*u*u and (d[c].min()<t.get('gap',30)*u)): keep[c]=1
    keep=keep*((strong|(e>lo)|(a>150)).astype(np.uint8))
    for x0,y0,x1,y1 in t.get('not',[]): keep[int(y0*h):int(y1*h),int(x0*w):int(x1*w)]=0
    keep=cv2.morphologyEx(keep,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(int(t.get('close',7)*u)|1,)*2))
    # a stone between its claws, a light on the metal: small holes belong to the piece
    n,ql,st,_=cv2.connectedComponentsWithStats(1-keep,connectivity=4)
    for j in range(1,n):
        if st[j,4]<t.get('hole',2600)*u*u: keep[ql==j]=1; strong[ql==j]=True
    new=keep*(a<90)
    if quick: return float(new.sum()/max(1,(a>90).sum()))
    sure=cv2.erode(keep,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(int(7*u)|1,)*2))*((strong)|(a>200)); wide=cv2.dilate(keep,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(int(t.get('edge',19)*u)|1,)*2)); tri=np.where(sure>0,1,np.where(wide>0,.5,0)).astype(np.float32)
    al=matte(O,tri); al=np.where(tri==1,1,np.where(tri==0,0,al)); near=cv2.GaussianBlur(cv2.dilate(new,np.ones((int(26*u)|1,)*2,np.uint8)).astype(np.float32),(0,0),5*u)
    out=(a/255.)*(1-near)+np.maximum(a/255.,al)*near if not t.get('all') else al
    for x0,y0,x1,y1 in t.get('wipe',[]): z=np.zeros((h,w),np.float32); z[int(y0*h):int(y1*h),int(x0*w):int(x1*w)]=1; out=out*(1-z*(cv2.dilate((a>200).astype(np.uint8),np.ones((9,9),np.uint8))==0))
    return O,out.clip(0,1),a,float(new.sum()/max(1,(a>90).sum()))
def paint(k,r,O,a):
    g=W.GREY.get(k); n=W.NEAR.get(k,70) if r=='w' else 70; o,al=W.white(O,a.astype(np.float32),n); o0=o.copy()
    # a pink or violet stone keeps its blue (white2 takes it for a cast of the room)
    x=open('../all/white2.py').read(); y="t=of(0); q[...,0]=np.minimum(q[...,0],q[...,1]*.995)*(1-t)+q[...,0]*t"; assert y in x; G_={'__name__':'x'}; exec(compile(x.replace(y,'pass'),'w','exec'),G_); o2,_=G_['white'](O,a.astype(np.float32),n); Lb=lab(O); m=np.median(Lb[a<.02],0); hue=np.degrees(np.arctan2(Lb[...,2]-m[2],Lb[...,1]-m[1])); z=cv2.GaussianBlur(((np.hypot(Lb[...,1]-m[1],Lb[...,2]-m[2])>12)&((hue<38)|(hue>125))).astype(np.float32),(0,0),1.5)[...,None]; o=(o*(1-z)+o2*z).round().clip(0,255).astype(np.uint8)
    if not T.get(f'{k}|{r}',{}).get('blue',any(c in k for c in COL)): o=o0
    if g: y=o.astype(np.float32); m=y.mean(2,keepdims=True); o=(m+(y-m)*g).round().clip(0,255).astype(np.uint8)
    # where the piece was whole already, its picture stays as it is
    f=f'{k}-{r}.png'; b=lambda f: cv2.imread((B if os.path.exists(B+f) else A)+f,1 if not f.endswith('-a.png') else 0); I=b(f); ao=b(f'{k}-{r}-a.png')
    if I.shape==o.shape and not T.get(f'{k}|{r}',{}).get('all'): q=s(cv2.erode(ao,np.ones((3,3),np.uint8)).astype(np.float32),175,245)*(1-s(np.hypot(*(lab(O)[...,1:]-lab(I)[...,1:]).transpose(2,0,1)),34,46)); q=cv2.GaussianBlur(q.astype(np.float32),(0,0),1.2)[...,None]; o=(o*(1-q)+I*q).round().clip(0,255).astype(np.uint8)
    for x0,y0,x1,y1 in T.get(f'{k}|{r}',{}).get('wipe',[]):
        h,w=al.shape; z=np.zeros((h,w),np.float32); z[int(y0*h):int(y1*h),int(x0*w):int(x1*w)]=1; z=cv2.GaussianBlur((z*(cv2.dilate((al>.3).astype(np.uint8),np.ones((7,7),np.uint8))==0)).astype(np.float32),(0,0),2)[...,None]; o=(o*(1-z)+255*z).round().astype(np.uint8)
    return o,al
def quick(q):
    cv2.setNumThreads(1)
    try: return q,outline(*q.split('|'),quick=True)
    except Exception as x: return q,-1
if __name__=='__main__' and sys.argv[1]=='list':
    from multiprocessing import Pool
    Q=[f'{k}|{r}' for k in R for r in('w','c') if R[k].get(r) is not None and os.path.exists(A+f'{k}-{r}.png') and os.path.exists(A+f'{k}-{r}-a.png')]
    with Pool(4) as P: L=sorted(P.map(quick,Q,chunksize=4),key=lambda x:-x[1])
    json.dump(L,open('q/whole2-list.json','w')); print(len(L),[x[0] for x in L if x[1]<0]); print([(x[0],round(x[1],3)) for x in L if x[1]>.02]); sys.exit()
SZ=int(os.environ.get('SZ',430))
if __name__=='__main__':
    c=sys.argv[1]; o=[]
    for q in sys.argv[2:]:
        k,r=q.split('|'); O,al,a,more=outline(k,r); J,al=paint(k,r,O,al); I=cv2.imread((B if os.path.exists(B+f'{k}-{r}.png') else A)+f'{k}-{r}.png'); print(q,round(more,3))
        if c=='write':
            for z in('','-a'): f=f'{k}-{r}{z}.png'; os.path.exists(B+f) or shutil.copy(A+f,B+f)
            cv2.imwrite(A+f'{k}-{r}.png',J); cv2.imwrite(A+f'{k}-{r}-a.png',(al*255).astype(np.uint8))
        f=lambda X:cv2.copyMakeBorder(cv2.resize(X,None,fx=SZ/max(X.shape[:2]),fy=SZ/max(X.shape[:2]),interpolation=cv2.INTER_AREA),0,max(0,SZ-round(X.shape[0]*SZ/max(X.shape[:2]))),0,max(0,SZ-round(X.shape[1]*SZ/max(X.shape[:2]))),cv2.BORDER_CONSTANT,value=(230,230,230))[:SZ,:SZ]
        t=np.vstack([f(X) for X in(O,I,J)]); cv2.putText(t,q[:40],(6,SZ*3-6),0,.55,(0,0,160),1); o.append(t)
    n=int(os.environ.get('N',6)); base=os.environ.get('OUT','q/whole2'); 
    for p in range(0,len(o),n): cv2.imwrite(f'{base}-{p//n}.jpg',np.hstack(o[p:p+n]),[1,88])
