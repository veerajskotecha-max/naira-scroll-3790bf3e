"""Three small faults in the white pictures (w/), mended once; the picture before is kept as <name>-was.png"""
import cv2,numpy as np,os
def load(k):
    p=f'w/{k}.png'; q=f'w/{k}-was.png'
    if not os.path.exists(q): cv2.imwrite(q,cv2.imread(p))
    return cv2.imread(q),p
# a stone at the back of the band through which the white had come
I,p=load('baguette-eternity-band-c'); h,w=I.shape[:2]; a=cv2.imread('w/baguette-eternity-band-c-a.png',0)
L=cv2.cvtColor(I.astype(np.float32)/255,cv2.COLOR_BGR2LAB); near=((L[...,0]>84)&(np.hypot(L[...,1],L[...,2])<26)).astype(np.uint8)
g=((L[...,1]<-22)).astype(np.uint8); n,lab,st,_=cv2.connectedComponentsWithStats(near); m=np.zeros((h,w),np.uint8)
for i in range(1,n):
    x,y,ww,hh,A=st[i]
    if A<60 or ww>w*.12 or hh>h*.3: continue
    c=(lab==i).astype(np.uint8); rim=(cv2.dilate(c,np.ones((9,9)))>0)&(c==0)
    if g[rim].mean()>.45 and hh>1.4*ww: m|=c; print('hole',x/w,y/h,ww,hh)
m=cv2.dilate(m,np.ones((11,11))); J=cv2.inpaint(I,m,7,cv2.INPAINT_TELEA); s=cv2.GaussianBlur(J,(0,0),5); k=cv2.GaussianBlur(m.astype(np.float32),(0,0),2.5)[...,None]; cv2.imwrite(p,(I*(1-k)+(.35*J+.65*s)*k).round().astype(np.uint8))
def wipe(name,lo,hi,grow,chroma):
    """what is grey and not the piece, between two heights: white"""
    I,p=load(name); h,w=I.shape[:2]; L=cv2.cvtColor(I.astype(np.float32)/255,cv2.COLOR_BGR2LAB); c=np.hypot(L[...,1],L[...,2])
    piece=cv2.morphologyEx(((c>chroma)|(L[...,0]<62)).astype(np.uint8),cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(grow*2+1,)*2)); n,lab,st,_=cv2.connectedComponentsWithStats(piece)
    for i in range(1,n):
        if st[i,4]<1500: piece[lab==i]=0
    k=1-cv2.GaussianBlur(cv2.dilate(piece,np.ones((5,5))).astype(np.float32),(0,0),1.6); y=np.arange(h)/h; z=(np.clip((y-lo)/.02+1,0,1)*np.clip((hi-y)/.03+1,0,1))[:,None]; k=(np.clip(k,0,1)*z)[...,None]
    cv2.imwrite(p,(I*(1-k)+255*k).round().astype(np.uint8))
wipe('clover-garland-necklace-w',0,.90,9,15)
wipe('baguette-tennis-necklace-w',0,.36,13,13)
def corner(name,poly,chroma):
    """an edge of the block it lies on: white, in this corner only"""
    I,p=load(name); h,w=I.shape[:2]; L=cv2.cvtColor(I.astype(np.float32)/255,cv2.COLOR_BGR2LAB); c=np.hypot(L[...,1],L[...,2])
    z=np.zeros((h,w),np.uint8); cv2.fillPoly(z,[(np.array(poly)*[w,h]).astype(np.int32)],1); a=cv2.imread(f'w/{name}-a.png',0); piece=cv2.dilate(((a>60)|(c>chroma)).astype(np.uint8),np.ones((9,9)))
    k=(cv2.GaussianBlur((z*(1-piece)).astype(np.float32),(0,0),2))[...,None]; cv2.imwrite(p,(I*(1-k)+255*k).round().astype(np.uint8))
if os.path.exists('corner.json'):
    import json
    for n,(poly,c) in json.load(open('corner.json')).items(): corner(n,poly,c)
