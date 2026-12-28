"""Her photo without any piece on it: PYTHONPATH=py python3 on/base.py -> on/base.png (896 x 1200, 24 cm wide)"""
import sys,cv2,numpy as np; sys.path[:0]=['on','n1','py']
from tools import *; import move
O=cv2.imread('../ref/img/teardrop-lariat~2.jpg'); S=cv2.imread('../all/hs/teardrop-lariat-2.png'); H,W=O.shape[:2]
# 1 the slip: its edge smooth, its colour from the light on the cloth
Y=cv2.cvtColor(O,cv2.COLOR_BGR2GRAY).astype(np.float32); d=np.abs(O.astype(int)-S).max(2); lab=cv2.cvtColor(O,cv2.COLOR_BGR2LAB).astype(np.float32); hue=np.degrees(np.arctan2(lab[...,2]-128,lab[...,1]-128)); ch=np.hypot(lab[...,1]-128,lab[...,2]-128)
cloth=((d>14)&(np.arange(H)[:,None]>650)).astype(np.uint8); cloth=cv2.morphologyEx(cloth,cv2.MORPH_OPEN,np.ones((3,3),np.uint8)); cloth=cv2.morphologyEx(cloth,cv2.MORPH_CLOSE,np.ones((7,7),np.uint8)); n,l,st,_=cv2.connectedComponentsWithStats(cloth); cloth=np.isin(l,[i for i in range(1,n) if st[i,4]>600]).astype(np.uint8)
warm=(ch>50)&(hue>58)&(cv2.dilate(cloth,np.ones((9,9),np.uint8))>0)&(np.arange(H)[:,None]>650); cloth=np.maximum(cloth,warm.astype(np.uint8)); cloth=cv2.morphologyEx(cloth,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8)); pad=cv2.copyMakeBorder(cloth,20,20,20,20,cv2.BORDER_REPLICATE).astype(np.float32); sm=cv2.GaussianBlur(pad,(0,0),2.6)[20:-20,20:-20]; soft=np.clip((sm-.5)*2.2+.5,0,1)
inside=cv2.erode(cloth,np.ones((9,9),np.uint8))>0; ys=Y[inside]; vs=S[inside].astype(np.float32); q=np.linspace(np.percentile(ys,.5),np.percentile(ys,99.5),14); tab=np.stack([[np.median(vs[(ys>a-8)&(ys<a+8)],0) for a in q]],0)[0]; ivory=np.dstack([np.interp(Y,q,tab[:,c]) for c in range(3)])
B=S.astype(np.float32); edge=cv2.dilate(cloth,np.ones((5,5),np.uint8))>0; near=(edge&(cloth<1)); skin=heal(O,cv2.dilate(cloth,np.ones((3,3),np.uint8))) if 0 else O.astype(np.float32)
bg=(S.min(2)>250); under=np.where(bg[...,None],S,O).astype(np.float32); X=under*(1-soft[...,None])+ivory*soft[...,None]; Z=np.where((edge|(cloth>0))[...,None],X,B)
# 2 the chain with its shadow, the two drops
Q=move.Q['teardrop-lariat']; L=[move.snap(O,p) for p in [Q['chain'],*Q['more']]]; none=lambda:np.zeros((H,W),np.uint8); low=int(np.argmax(L[0][:,1])); left,right=L[0][:low+1],L[0][low:]
def off(m,g):
    global Z; m=np.where(cloth>0,0,m); Z=heal(Z.astype(np.float32),m>60,g)
right=np.vstack([right,[[706,516]]]); left=np.vstack([[[309,578]],left]); off(stroke((H,W),right+[2,2.5],14),(-34,-38)); off(stroke((H,W),left+[1.5,2],14),(44,6))
m=none()
for x,y,rx,ry in ((375,860,28,30),(362,1024,34,58),(325,1104,36,62)): cv2.ellipse(m,(x,y),(rx,ry),0,0,360,255,-1)
for p in L[1:]: m=np.maximum(m,stroke((H,W),p+[2,2],17))
off(m,(92,8))
# 3 where two things meet behind a piece, each is filled from its own side
def poly(P): m=np.zeros((H*4,W*4),np.uint8); cv2.fillPoly(m,[np.round(np.array(P)*4).astype(np.int32)],255); return cv2.resize(m,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255
def two(m,A,g,dark=None,grain=None,soft=1.,line=.7):
    """m: the place; A: share that belongs to the hair, taken from g=(dx,dy) away and run out softly over `soft` px; the rest is skin, from the skin round it"""
    global Z; m=m>0; ys,xs=np.where(m); box=np.zeros((H,W),bool); box[max(ys.min()-14,0):ys.max()+14,max(xs.min()-14,0):xs.max()+14]=1; hair=np.roll(Z,(-g[1],-g[0]),(0,1))
    if dark is not None: hair=hair*dark[...,None]
    lum=cv2.cvtColor(Z.clip(0,255).astype(np.uint8),cv2.COLOR_BGR2LAB)[...,0]; no=box&((A>.02)|(cv2.dilate((lum<70).astype(np.uint8),np.ones((3,3),np.uint8))>0)); skin=heal(Z.astype(np.float32),(m|no)&box,grain,1); a=cv2.GaussianBlur(A,(0,0),line)[...,None]
    w=cv2.GaussianBlur(cv2.dilate(m.astype(np.uint8),np.ones((3,3),np.uint8)).astype(np.float32),(0,0),.9); k=int(2*soft)+1; run=np.clip(cv2.distanceTransform(cv2.dilate(m.astype(np.uint8),cv2.getStructuringElement(2,(k,k))),cv2.DIST_L2,5)/max(soft,1),0,1); run=run*run*(3-2*run); w=np.where(A>.5,np.maximum(w,run) if soft>1 else w,w)[...,None]; Z=Z*(1-w)+(hair*a+skin*(1-a))*w
Z=np.where((off_l:=stroke((H,W),np.array([[311,578],[303,592],[298,606],[297,622]],float),17)>0)[...,None],O.astype(np.float32),Z)
two(stroke((H,W),np.array([[312,580],[304,592],[299,606],[298,625],[300,640]],float),13),poly([(200,500),(313.5,500),(313.3,585),(309,593),(300,598.5),(270,614),(236,634),(200,650)]),(-3,-46))
Z=np.where((stroke((H,W),np.array([[682,512],[700,528],[704,545],[690,560]],float),18)>0)[...,None],O.astype(np.float32),Z)
two(stroke((H,W),np.array([[684,516],[692,520],[700,528],[703,540],[698,553],[690,566],[680,580]],float),12),poly([(663,480),(683,516),(705,543),(752,569),(860,560),(860,470)]),(40,8),grain=(-30,-6))
# 4 the hoop: the lobe closes under its post, behind it hair and neck
lobe=poly([(638,212),(645,221.5),(653,229),(662,232.4),(672,232.6),(682,229.5),(692,222.5),(706,212),(706,150),(638,150)]); hoop=poly([(666,203),(676,203),(681,212),(682,221),(692,227),(697,240),(699,275),(696,300),(684,322),(676,331),(655,332),(640,318),(635,290),(637,268),(643,255),(643,238),(652,229),(664,224)]); hoop=cv2.dilate(hoop,np.ones((5,5),np.uint8))
hair=poly([(637,214),(638,250),(640,300),(642,360),(800,360),(800,200),(707,211),(692,222.5),(682,229.5),(672,232.6),(662,232.4),(653,229),(645,221.5)]); xx=np.arange(W)[None,:].repeat(H,0); dark=np.clip(.3+(xx-640)/62,.3,1).astype(np.float32); two(hoop*(lobe<.5),hair,(62,14),dark,soft=16,line=1.3); 
no=hoop*(lobe>.3); Z=np.where((lobe*hoop>.02)[...,None]&False,Z,Z); keep=Z.copy(); T=heal(Z.astype(np.float32),((hoop>0)&(lobe>.02))|((lobe<.98)&(poly([(630,195),(715,195),(715,245),(630,245)])>0)),None,1); w=(lobe*cv2.GaussianBlur(cv2.dilate((hoop>0).astype(np.uint8),np.ones((3,3),np.uint8)).astype(np.float32),(0,0),.8))[...,None]; Z=keep*(1-w)+T*w
# 5 the other hoop, a glimpse of it under her chin
two(poly([(199,341),(214,350),(232,355.5),(250,357.5),(264,360),(276,365),(270,373),(240,379),(214,371),(202,353)]),poly([(190,330),(199,341),(214,350),(232,355.5),(250,357.5),(264,360),(280,366),(280,420),(190,420)]),(3,30),soft=9)
cv2.imwrite('on/base.png',Z.clip(0,255).round().astype(np.uint8)); np.save('on/cloth.npy',soft)
