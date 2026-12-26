"""Photos done again by hand: the cuff on her from further away; the oval necklace without the linen; pairs that were photographed far apart put closer.  python3 again.py  (starts from the kept originals)"""
import cv2,numpy as np,json,os,shutil
def keep(f):
    g=f[:-4]+'-far.png'
    if not os.path.exists(g): shutil.copy(f,g)
    return cv2.imread(g,cv2.IMREAD_UNCHANGED)
def cuff():
    I=cv2.imread('../stones/all/emerald-square-ear-cuff__4.jpg').astype(np.float32); L=cv2.cvtColor(I/255,cv2.COLOR_BGR2LAB); l,a,b=L[...,0],L[...,1],L[...,2]
    m=((l>74)&(a<7)&(b<22)).astype(np.uint8); m[:,:640]=0; yy,xx=np.mgrid[:1000,:1000]; low=(yy>640)&(xx>600); m|=((l>78)&(a<8)&(b<24)&low).astype(np.uint8)
    n,lab,st,_=cv2.connectedComponentsWithStats(m); m=(lab==1+st[1:,4].argmax()).astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))
    M=m[...,None].astype(np.float32); bg=cv2.GaussianBlur(I*M,(0,0),40)/np.maximum(cv2.GaussianBlur(M,(0,0),40)[...,None],1e-3)
    hair=((l<72)&(a<16)&(xx>640)&(yy<720)).astype(np.uint8); near=cv2.dilate(m,np.ones((61,61),np.uint8)); W=np.maximum(cv2.GaussianBlur(cv2.dilate(m,np.ones((3,3),np.uint8)).astype(np.float32),(0,0),1.6),cv2.GaussianBlur((hair&near).astype(np.float32),(0,0),5)); W=np.clip(W,0,1)[...,None]
    o=np.clip(I/np.maximum(bg,60)*255*1.02,0,255); o=I*(1-W)+o*W; C=(cv2.GaussianBlur(m.astype(np.float32),(0,0),2.2)>.985)[...,None]; o=np.where(C,np.maximum(o,250),o); o=np.where(cv2.erode(m,np.ones((9,9),np.uint8))[...,None]>0,255,o)
    cv2.imwrite('hs2/emerald-square-ear-cuff-4.png',o.astype(np.uint8)); A=json.load(open('hs2/at.json')); A['emerald-square-ear-cuff:4']=[.61,.375]; json.dump(A,open('hs2/at.json','w')); R=json.load(open('roles.json')); R['emerald-square-ear-cuff']['h']=4; json.dump(R,open('roles.json','w'))
def oval():
    f='w/lumiere-oval-necklace-w.png'; I=keep(f).astype(np.float32); a=keep('w/lumiere-oval-necklace-w-a.png'); m=np.zeros(I.shape[:2],np.uint8)
    P=[(596,258,27),(545,265,27),(490,255,14),(440,238,17),(400,214,24),(350,203,32),(310,212,34),(265,240,38),(235,290,41),(206,342,41),(186,402,41),(182,462,40),(185,522,41),(200,577,43),(222,622,43),(253,662,42),(295,694,46),(350,712,46),(412,711,46),(472,691,46),(528,654,46),(578,609,45),(628,554,47),(672,501,47),(718,451,45),(766,409,43),(815,377,40),(862,366,33),(910,376,29),(960,396,27),(1010,418,26)]
    for (x,y,r),(u,v,s) in zip(P,P[1:]):
        for t in np.linspace(0,1,24): cv2.circle(m,(int(x+(u-x)*t),int(y+(v-y)*t)),int(round(r+(s-r)*t)),1,-1)
    s=cv2.GaussianBlur(np.roll(m,(16,8),(0,1)).astype(np.float32),(0,0),13)*.13; bg=255-s[...,None]*np.float32([120,140,150]); w=cv2.GaussianBlur(m.astype(np.float32),(0,0),2)[...,None]
    cv2.imwrite(f,(I*w+bg*(1-w)).round().astype(np.uint8)); cv2.imwrite('w/lumiere-oval-necklace-w-a.png',(a*w[...,0]).astype(np.uint8))
def put(k,parts,size):
    """parts: (x0,y0,x1,y1) of the photo -> (x,y) of the new one; darker of the two, so that the soft shadows stay"""
    I=keep(f'w/{k}-w.png'); a=keep(f'w/{k}-w-a.png'); w,h=size; O=np.full((h,w,3),255,np.uint8); A=np.zeros((h,w),np.uint8)
    for (x0,y0,x1,y1),(x,y) in parts:
        p=I[y0:y1,x0:x1].astype(np.float32); q=a[y0:y1,x0:x1]; e=np.ones(q.shape,np.float32); n=26; r=np.linspace(0,1,n); e[:n]*=r[:,None]; e[-n:]*=r[::-1,None]; e[:,:n]*=r[None]; e[:,-n:]*=r[None,::-1]
        e=np.maximum(e,cv2.GaussianBlur((q>60).astype(np.float32),(0,0),1.5))[...,None]; p=(p*e+255*(1-e)).round().astype(np.uint8); H,W=q.shape
        O[y:y+H,x:x+W]=np.minimum(O[y:y+H,x:x+W],p); A[y:y+H,x:x+W]=np.maximum(A[y:y+H,x:x+W],q)
    cv2.imwrite(f'w/{k}-w.png',O); cv2.imwrite(f'w/{k}-w-a.png',A)
cuff(); oval()
put('clover-trio-edit',[((130,270,440,570),(345,230)),((438,385,683,565),(230,492)),((683,455,880,580),(520,557))],(1000,1000))
put('prism-cluster-studs-silver',[((150,500,500,735),(260,420)),((500,500,850,735),(400,650))],(1000,1242))
put('petite-bow-studs',[((90,460,485,770),(230,380)),((500,460,900,770),(400,640))],(1000,1242))
def cards():
    """two pieces their size card shows whole (the other photos cut them off): outlines in cut/card"""
    import white2
    for k,reach in(('tubogas-dome-ring',34),('petite-riviere-bracelet',46)):
        I=cv2.imread(f'../stones/all/{k}__90.jpg'); a=cv2.imread(f'cut/card/{k}-w.png',cv2.IMREAD_UNCHANGED)[...,3].astype(np.float32)/255
        if k[0]=='t': L=cv2.cvtColor(I.astype(np.float32)/255,cv2.COLOR_BGR2LAB); c=cv2.morphologyEx((L[...,2]>16).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((15,15),np.uint8)); a*=cv2.GaussianBlur(cv2.erode(c,np.ones((3,3),np.uint8)).astype(np.float32),(0,0),1)
        o,a=white2.white(I,a,reach); cv2.imwrite(f'w/{k}-w.png',o); cv2.imwrite(f'w/{k}-w-a.png',(a*255).astype(np.uint8))
def studs():
    """the studs of the three sets, as a second photo: the first shows the set"""
    R=json.load(open('roles.json'))
    for k in('round-bezel-set','cushion-bezel-set','trillion-bezel-set'):
        R[k]['v3']=3
        for e in('','-a'): shutil.copy(f'w/{k}-w{e}.png',f'w/{k}-v3{e}.png')
    json.dump(R,open('roles.json','w'))
cards(); studs()

def shade(a,dx,dy,b,k): return 1-cv2.GaussianBlur(np.roll(a,(dy,dx),(0,1)).astype(np.float32)/255,(0,0),b)[...,None]*k*np.float32([.8,.94,1.])
def floor(k,polys,gone=(),clear=None):
    """traces of the stone block beside the piece: white there, with the shadow the piece throws"""
    f=f'w/{k}-w.png'; I=keep(f).astype(np.float32); a=keep(f'w/{k}-w-a.png').copy(); m=np.zeros(a.shape,np.uint8); g=m.copy()
    for p in polys: cv2.fillPoly(m,[np.int32(p)],1)
    for p in gone: cv2.fillPoly(g,[np.int32(p)],1)
    a[g>0]=0; w=cv2.GaussianBlur(np.maximum(m,g).astype(np.float32),(0,0),7); w=np.where(g>0,1,w); e=np.clip((a.astype(np.float32)-70)/110,0,1); w=(w*(1-e))[...,None]
    cv2.imwrite(f,(I*(1-w)+255*shade(a,8,12,7,.16)*w).clip(0,255).round().astype(np.uint8)); cv2.imwrite(f'w/{k}-w-a.png',a)
floor('duo-link-necklace',[[(730,360),(960,330),(960,640),(730,640)],[(150,500),(400,500),(440,790),(180,800)],[(500,80),(800,80),(800,165),(540,150)]])
floor('baroque-pearl-lariat',[[(440,330),(560,330),(560,720),(380,720),(380,655),(428,650)]],[[(440,338),(560,338),(560,720),(380,720),(380,652),(418,646),(430,625),(430,400)],[(694,190),(760,190),(760,320),(660,290),(690,262)]])
def edge():
    """the black line around the photo"""
    f='hs2/triple-dawn-cuff-2.png'; I=keep(f); h,w=I.shape[:2]; cv2.imwrite(f,cv2.resize(I[8:h-10,12:w-14],(w,h),interpolation=cv2.INTER_CUBIC))
def strap():
    """the strap behind her fingers, in the colour of the slip"""
    f='hs2/baguette-tennis-necklace-0.png'; I=keep(f); L=cv2.cvtColor(I.astype(np.float32)/255,cv2.COLOR_BGR2LAB); m=np.zeros(I.shape[:2],np.uint8); cv2.fillPoly(m,[np.int32([(98,312),(136,312),(156,370),(166,420),(172,500),(190,612),(150,612),(140,500),(128,420)])],1)
    g=np.zeros_like(m); cv2.fillPoly(g,[np.int32([(144,446),(172,456),(170,512),(150,502)]),np.int32([(150,575),(196,600),(192,622),(160,600)])],1); T=np.where(g>0,36,43); m|=g
    c=((L[...,2]>T)&(m>0)).astype(np.uint8); c=cv2.morphologyEx(cv2.morphologyEx(c,cv2.MORPH_OPEN,np.ones((3,3),np.uint8)),cv2.MORPH_CLOSE,np.ones((9,9),np.uint8))*m; w=cv2.GaussianBlur(c.astype(np.float32),(0,0),1.3)[...,None]
    N=L.copy(); N[...,0]=np.clip(L[...,0]*1.0+16,0,84); N[...,1]=-.5; N[...,2]=1.5; o=cv2.cvtColor(N,cv2.COLOR_LAB2BGR)*255; cv2.imwrite(f,(I*(1-w)+o*w).clip(0,255).round().astype(np.uint8)); cv2.imwrite('d14m.png',c*255)
edge(); strap()
def domes():
    """the two dome rings on her hand: without the wall beside it, and the hand whole again"""
    o=cv2.imread('../stones/all/granule-dome-ring__2.jpg').astype(np.float32)
    for f in('hs2/granule-dome-ring-2.png','hs2/silver-dome-ring-3.png'):
        I=keep(f).astype(np.float32); w=np.clip((150-np.arange(I.shape[1]))/12+.5,0,1)[None,:,None]; I=I*(1-w)+255*w
        m=np.zeros(I.shape[:2],np.float32); cv2.fillPoly(m,[np.int32([(235,700),(345,690),(345,794),(235,794)])],1); m=cv2.GaussianBlur(m,(0,0),6)[...,None]; cv2.imwrite(f,(I*(1-m)+o*m).round().clip(0,255).astype(np.uint8))
domes()
