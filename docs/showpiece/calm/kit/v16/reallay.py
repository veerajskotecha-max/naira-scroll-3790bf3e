"""the real bracelets of the other colours on her arm of the try-on.  PYTHONPATH=py:../models python3 r25/reallay.py -> r25/v/out/bougainvillea-vine-bracelet~<Colour>-t.png"""
import cv2,numpy as np,sys; sys.path[:0]=['r25','../models']
from realcut import J,cutout
lab=lambda B:cv2.cvtColor(B.astype(np.float32)/255,cv2.COLOR_BGR2LAB); bgr=lambda L:np.clip(cv2.cvtColor(L.astype(np.float32),cv2.COLOR_LAB2BGR)*255,0,255)
sm=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); disk=lambda r:cv2.getStructuringElement(2,(2*r+1,)*2)
def fill(I,hole,rough=1.0,seed=3):
    """what lies under a thing: the colour round it, carried in from all sides, with the fine grain of the skin beside it"""
    I=I.astype(np.float32); ok=(hole<1).astype(np.float32); out=I.copy(); acc=np.zeros_like(I); w=np.zeros(ok.shape,np.float32)
    for s in (3,6,12,24,48):
        n=cv2.GaussianBlur(ok,(0,0),s); v=cv2.GaussianBlur(I*ok[...,None],(0,0),s)/np.maximum(n,1e-6)[...,None]; k=(1-w)*np.clip(n*6-.6,0,1); acc+=v*k[...,None]; w+=k
    base=acc/np.maximum(w,1e-6)[...,None]; g=I-cv2.GaussianBlur(I,(0,0),4); sd=(g*ok[...,None]).reshape(-1,3).std(0); r=np.random.default_rng(seed).normal(0,1,ok.shape).astype(np.float32); r=cv2.GaussianBlur(r,(0,0),1.1); r/=r.std(); base=base+r[...,None]*np.clip(sd,0,5)*.8*rough
    e=cv2.GaussianBlur(cv2.dilate(hole.astype(np.uint8),disk(2)).astype(np.float32),(0,0),1.5)[...,None]; return I*(1-e)+base*e
def mls(P,Q,h,w,ox,oy):
    """for every dot of the new picture where it comes from in the old one, each neighbourhood only turned and scaled (moving least squares)"""
    P=np.float32(P); Q=np.float32(Q); y,x=np.mgrid[:h,:w].astype(np.float32); v=np.stack([x+ox,y+oy],-1); d=((v[...,None,:]-Q)**2).sum(-1); W=1/(d+30)**1.5; W/=W.sum(-1,keepdims=True); qs=W@Q; ps=W@P; qh=Q-qs[...,None,:]; ph=P-ps[...,None,:]; mu=(W*(qh**2).sum(-1)).sum(-1); a=(W*(qh*ph).sum(-1)).sum(-1)/mu; b=(W*(qh[...,0]*ph[...,1]-qh[...,1]*ph[...,0])).sum(-1)/mu; u=v-qs; return np.stack([a*u[...,0]-b*u[...,1]+ps[...,0],b*u[...,0]+a*u[...,1]+ps[...,1]],-1).astype(np.float32)
VINE={'fuchsia':[[(735,1064),(741,1078),(750,1098),(762,1112),(778,1124),(792,1134),(802,1152)],[(684,988),(693,1004)]],'violet':[[(642,888),(650,900),(664,904),(680,908),(696,920),(712,936)],[(796,990),(806,1000),(818,1018),(836,1034),(852,1044),(870,1048),(884,1062)]]}
def matte(n):
    k,f,(x0,y0,x1,y1),L=J[n]; I,M=cutout(n); I=I.astype(np.float32); near=(cv2.dilate((M>.3).astype(np.uint8),disk(5))>0); v=np.zeros(M.shape,np.uint8)
    for l in VINE[n]: cv2.polylines(v,[np.int32(l)-np.int32([x0,y0])],False,1,13)
    near|=v>0; hole=cv2.dilate(near.astype(np.uint8),disk(3)); S=fill(I,hole,0); A=lab(I); B=lab(S); ca=np.hypot(A[...,1],A[...,2]); cb=np.hypot(B[...,1],B[...,2]); hue=np.degrees(np.arctan2(A[...,2],A[...,1]))
    drop=sm((cb-ca)/np.maximum(cb,1),.24,.5); stone=sm(-np.abs(((hue+20+180)%360)-180),-52,-38)*sm(ca,8,14); thing=np.maximum(drop,stone)   # metal has less colour than skin, the stones another one
    skin=(1-thing)*sm(-np.abs(A[...,0]-B[...,0]*.92),-34,-16)
    a=np.maximum(np.clip((M-.35)/.3,0,1),thing*(v>0)); rim=cv2.erode((M>.5).astype(np.uint8),disk(2))<1; a=np.where(rim,a*np.clip(thing*1.5,0,1),a); a=cv2.GaussianBlur(a.astype(np.float32),(0,0),.6)
    sh=np.clip(A[...,0]/np.maximum(B[...,0],1),.45,1); sh=np.where(a>.3,1,sh); far=cv2.GaussianBlur(cv2.dilate(near.astype(np.uint8),disk(3)).astype(np.float32),(0,0),4); sh=1-(1-sh)*far*(1-stone); return I,a,cv2.GaussianBlur(sh.astype(np.float32),(0,0),1),(x0,y0)
def bare():
    """her arm without the white bracelet"""
    T=cv2.imread('r25/v/bougainvillea-vine-bracelet-t.png',-1); m=np.zeros(T.shape[:2],np.uint8)
    for p in ([(352,496),(392,452),(408,462),(404,482),(428,466),(448,470),(446,486),(434,496),(456,512),(476,516),(490,528),(520,516),(534,534),(556,546),(550,562),(540,572),(556,586),(562,622),(574,622),(600,630),(594,644),(586,652),(598,672),(612,696),(598,722),(586,752),(548,772),(532,768),(552,730),(554,688),(560,644),(544,604),(526,584),(508,600),(486,584),(472,570),(476,550),(462,532),(444,520),(442,534),(424,530),(414,508),(396,492),(376,506)],): cv2.fillPoly(m,[np.int32(p)],1)
    cv2.fillPoly(m,[np.int32([(404,470),(446,464),(458,492),(452,508),(424,512)])],1); m=cv2.dilate(m,disk(4)); a=T[...,3].astype(np.float32)/255; w=np.where(a>.02,1,0)[...,None]
    arm=np.zeros(a.shape,np.uint8); cv2.fillPoly(arm,[np.int32([(340,555),(362,526),(382,503),(396,488),(408,474),(420,462),(436,446),(520,440),(640,560),(640,640),(622,652),(608,668),(597,686),(585,706),(571,728),(556,746),(538,764),(524,782),(515,800),(380,800)])],1,cv2.LINE_AA)
    al=cv2.GaussianBlur(arm.astype(np.float32),(0,0),1.6); al=np.where(m>0,al,a); al=np.where((m>0)&(arm<1),np.minimum(al,1),al)
    # one clean outline where the old edge and the drawn one meet
    zone=cv2.GaussianBlur(cv2.dilate(m,disk(9)).astype(np.float32),(0,0),3); hard=(al>.5).astype(np.uint8); pad=40; hp=cv2.copyMakeBorder(hard,pad,pad,pad,pad,cv2.BORDER_REPLICATE); hp=cv2.morphologyEx(cv2.morphologyEx(hp,cv2.MORPH_CLOSE,disk(9)),cv2.MORPH_OPEN,disk(9)); hp=np.clip((cv2.GaussianBlur(hp.astype(np.float32),(0,0),5)-.5)*3.2+.5,0,1)[pad:-pad,pad:-pad]; al=al*(1-zone)+np.where(hp>.02,hp,np.minimum(al,.12)*(m<1))*zone
    # the skin carried under it, only from skin
    X=T[...,:3].astype(np.float32); hole=((m>0)|(a<.97)).astype(np.uint8); F=fill(X,hole,1.0); c=X.copy(); z=cv2.GaussianBlur(cv2.dilate(m,disk(1)).astype(np.float32),(0,0),1.2)[...,None]; c=c*(1-z)+F*z
    # it turns from the light towards its lower edge, as it does above and below the bracelet
    return c,al,T
TO={'fuchsia':([(672,972),(711,1036),(772,1118),(822,1168)],.95),'violet':([(634,884),(758,965),(852,1044),(904,1074)],.97)}
ENDS=((386,481),(583,702))
def lay(n,say):
    I,a,sh,(x0,y0)=matte(n); C,al,T=bare(); P,keep=TO[n]; P=np.float32(P); p,q=P[0],P[-1]; u,v=np.float32(ENDS[0]),np.float32(ENDS[1]); d,e=q-p,v-u; s=np.hypot(*e)/np.hypot(*d); t=np.arctan2(e[1],e[0])-np.arctan2(d[1],d[0]); R=s*np.float32([[np.cos(t),-np.sin(t)],[np.sin(t),np.cos(t)]]); Q=(P-p)@R.T+u; r=26/s*1.2
    off=np.float32([(0,0),(1,0),(-1,0),(0,1),(0,-1)])*r; PP=np.vstack([c+off for c in P]); QQ=np.vstack([c+off@R.T*keep for c in Q]); H,W=al.shape; x,y=300,400; h,w=420,400; m=mls(PP,QQ,h,w,x,y)-np.float32([x0,y0]); f=lambda X,b:cv2.remap(X.astype(np.float32),m[...,0],m[...,1],cv2.INTER_CUBIC if s>=.95 else cv2.INTER_AREA,borderMode=cv2.BORDER_CONSTANT,borderValue=b)
    if s<.95: I,a,sh=[cv2.GaussianBlur(X,(0,0),.45/s) for X in (I,a,sh)]
    J2=np.clip(f(I,(0,0,0)),0,255); A=np.clip(f(a,0),0,1); S=np.clip(f(sh,1),.4,1); J2=np.clip(J2+(.5 if s>1 else .25)*(J2-cv2.GaussianBlur(J2,(0,0),1.3)),0,255); print(n,'scale',round(float(s),3),'turn',round(float(np.degrees(t)),1))
    out=C.copy(); al2=al.copy(); sl=(slice(y,y+h),slice(x,x+w)); SK=C[sl]*(S[...,None]**np.float32([1.12,1.0,.86])); out[sl]=SK*(1-A[...,None])+J2*A[...,None]; na=A+al[sl]*(1-A); g=(A/np.maximum(na,1e-4))[...,None]; out[sl]=np.where((al[sl]<.98)[...,None],J2*g+SK*(1-g),out[sl]); al2[sl]=na
    O=np.dstack([out,al2*255]).round().clip(0,255).astype(np.uint8); cv2.imwrite(f'r25/v/out/bougainvillea-vine-bracelet~{say}-t.png',O); return O,T
if __name__=='__main__':
    V=[]; C,al,T=bare(); z=lambda O:cv2.resize((O[...,:3]*(O[...,3:]/255.)+244*(1-O[...,3:]/255.)).astype(np.uint8)[400:830,320:720],None,fx=1.6,fy=1.6,interpolation=cv2.INTER_CUBIC); V=[z(T),z(np.dstack([C,al*255]))]
    for n,say in(('fuchsia','Fuchsia'),('violet','Violet')): V.append(z(lay(n,say)[0]))
    cv2.imwrite('q/reallay.jpg',np.vstack([np.hstack(V[:2]),np.hstack(V[2:])]),[1,92])
