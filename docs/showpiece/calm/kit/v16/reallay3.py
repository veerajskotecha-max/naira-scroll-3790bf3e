"""stone by stone, from the shop's own studio photo of that colour into the setting she wears: huggies and eternity band.  PYTHONPATH=py:r25:q python3 r25/reallay3.py"""
import cv2,numpy as np,sys; sys.path[:0]=['r25','q']
K=8 # finer than the picture while it is put together
lab=lambda B:cv2.cvtColor(B.astype(np.float32)/255,cv2.COLOR_BGR2LAB); bgr=lambda L:np.clip(cv2.cvtColor(L.astype(np.float32),cv2.COLOR_LAB2BGR)*255,0,255); sm=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
d=lambda L,ox:[((x-ox)/1.35+320,y/1.35+200) for x,y in L]
HUG={'Crystal':('baguette-huggi-03',d([(117,68),(75,130),(40,201),(22,282),(20,360),(31,434),(54,495),(92,538),(150,578)],0),d([(203,87),(165,150),(128,222),(112,300),(111,380),(122,457),(140,520),(187,562),(228,584)],0)),
 'Emerald':('baguette-huggi-04',d([(600,173),(558,236),(529,307),(511,386),(506,467),(517,543),(541,606),(578,649),(640,690)],486),d([(688,190),(650,255),(614,330),(596,408),(595,487),(607,568),(627,627),(672,668),(712,692)],486)),
 'Amethyst':('baguette-huggi-05',d([(1087,172),(1045,236),(1015,308),(998,387),(993,467),(1003,545),(1024,606),(1064,650),(1126,690)],972),d([(1173,190),(1136,257),(1100,330),(1084,411),(1083,488),(1094,568),(1116,627),(1158,668),(1200,692)],972))}
HT=([(128,51),(135,68),(139.5,88),(142,112),(142.5,136),(139,159),(132,177),(122,190),(112,198)],[(98,51),(107,68),(112.5,89),(114.5,113),(114,137),(110,159.5),(103,178),(95,192),(84,199)])
RY=[293,397,496,611,729,837,909,967]; cell=lambda i,r=False:(RY[i],RY[i+1]) if not r else (RY[i+1],RY[i])
RT=([(212,212.5),(201,215.5),(192,221.5),(184,230.5),(174,244.5),(165.5,258),(162,270),(160.5,282),(163,291.5)],[(225.5,224.5),(219.5,226.5),(209.5,233.5),(200.5,242.5),(190.5,255),(183.5,268.5),(179,280),(176.5,292),(180,302)])
def quads(I,src,dst,shape,grow=.06):
    """each four corners of the photograph into four corners of the picture"""
    H,W=shape; O=np.zeros((H*K,W*K,3),np.float32); A=np.zeros((H*K,W*K),np.float32)
    for s,t in zip(src,dst):
        s=np.float32(s); t=np.float32(t); k=np.hypot(*(s[1]-s[0]))/max(1e-3,np.hypot(*(t[1]-t[0]))*K); J=cv2.GaussianBlur(I,(0,0),max(.01,.5*k)) if k>1 else I; M=cv2.getPerspectiveTransform(s,t*K); w=cv2.warpPerspective(J,M,(W*K,H*K),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
        c=t.mean(0); u=c+(t-c)*np.float32([1+grow,1+grow]); m=np.zeros((H*K,W*K),np.uint8); cv2.fillConvexPoly(m,np.round(u*K).astype(np.int32),1); m=m.astype(np.float32); new=m*(1-A) if False else m; e=np.zeros_like(m,np.uint8); cv2.fillConvexPoly(e,np.round(t*K).astype(np.int32),1); put=((e>0)|((m>0)&(A<=0))); O[put]=w[put]; A[put]=1
    f=lambda X:cv2.resize(X,(W,H),interpolation=cv2.INTER_AREA); a=f(A); return f(O*A[...,None])/np.maximum(a,1e-4)[...,None],a
GOLDY=np.float32([[0,2,3],[25,9,22],[50,9,36],[75,4,34],[95,0,14]])
def gild(L,w):
    """what still has the old stone's colour at its edge becomes the gold it is"""
    l=L[...,0]; t=L.copy(); t[...,1]=np.interp(l,GOLDY[:,0],GOLDY[:,1]); t[...,2]=np.interp(l,GOLDY[:,0],GOLDY[:,2]); return L*(1-w[...,None])+t*w[...,None]
def huggies(say):
    f,o,i=HUG[say]; T=cv2.imread('r25/v/baguette-huggies-t.png',-1); I=cv2.imread(f'q/orig/{f}.jpg').astype(np.float32); X=T[...,:3].astype(np.float32); a=T[...,3]/255.; L=lab(X)
    red=sm(np.degrees(np.arctan2(L[...,2],L[...,1]))*-1,-44,-26)*sm(np.hypot(L[...,1],L[...,2]),7,13); red=cv2.dilate(red.astype(np.float32),np.ones((3,3))); G=bgr(gild(L,red))
    src=[(o[k],i[k],i[k+1],o[k+1]) for k in range(8)]; dst=[(HT[0][k],HT[1][k],HT[1][k+1],HT[0][k+1]) for k in range(8)]; N,A=quads(I,src,dst,a.shape,.10); y=np.arange(a.shape[0])[:,None]; N=N*np.interp(y,[50,120,200],[.97,.95,.80])[...,None]; N=np.clip(N+.3*(N-cv2.GaussianBlur(N,(0,0),.9)),0,255); A=A*np.clip((a-.45)/.3,0,1)
    O=G*(1-A[...,None])+N*A[...,None]; o=np.dstack([O,T[...,3:]]).round().clip(0,255).astype(np.uint8); cv2.imwrite(f'r25/v/out/baguette-huggies~{say}-t.png',o); return T,o
def band(say):
    f={'Ruby':'01','Amethyst':'04'}[say]; T=cv2.imread('r25/v/baguette-eternity-band-t.png',-1); I=cv2.imread(f'q/orig/baguette-etern-{f}.jpg').astype(np.float32); m=cv2.imread('r25/v/baguette-eternity-band-t-m.png',0)/255.; X=T[...,:3].astype(np.float32); L=lab(X); near=cv2.GaussianBlur(cv2.dilate((m>.3).astype(np.uint8),np.ones((9,9))).astype(np.float32),(0,0),1); green=near*sm(-(L[...,1]-.32*np.minimum(L[...,2],25)),-2.5,3); G=bgr(gild(L,green))
    C=[cell(6,True),cell(0),cell(1),cell(2),cell(3),cell(4),cell(5),cell(6)]; x0,x1=563,747; ro=[np.float32(p)*.93+np.float32(q)*.07 for p,q in zip(*RT)]; ri=[np.float32(q)*.95+np.float32(p)*.05 for p,q in zip(*RT)]; src=[((x0,p),(x1,p),(x1,q),(x0,q)) for p,q in C]; dst=[(ro[k],ri[k],ri[k+1],ro[k+1]) for k in range(8)]; N,A=quads(I,src,dst,m.shape,.02); xx=np.arange(m.shape[1])[None]; N=N*np.interp(xx,[160,185,226],[.86,1.02,.74])[...,None]*np.float32([.94,.97,1.0]); N=np.clip(N+.35*(N-cv2.GaussianBlur(N,(0,0),.9)),0,255); A=cv2.GaussianBlur(A,(0,0),.4)
    O=G*(1-A[...,None])+N*A[...,None]; o=np.dstack([O,T[...,3:]]).round().clip(0,255).astype(np.uint8); cv2.imwrite(f'r25/v/out/baguette-eternity-band~{say}-t.png',o); return T,o
if __name__=='__main__':
    from zoom28 import jew; V=[]
    for h,fn,S in(('baguette-huggies',huggies,HUG),('baguette-eternity-band',band,('Ruby','Amethyst'))):
        z=jew(h,440,440,.14); r=[]
        for s in S: T,o=fn(s); r=r or [z(T)]; r.append(z(o))
        r+=[np.full_like(r[0],255)]*(4-len(r)); V.append(np.hstack(r))
    cv2.imwrite('q/reallay3.jpg',np.vstack(V),[1,92])
