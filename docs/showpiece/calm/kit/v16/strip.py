"""a band of stones taken off the shop's own photo of that colour, unrolled, and laid along the band she wears in the try-on"""
import cv2,numpy as np,sys,os; sys.path[:0]=['../models','r25']; import sam
from scipy.ndimage import gaussian_filter1d as g1, map_coordinates as mc
sig=lambda m:1/(1+np.exp(-np.clip(m,-30,30))); disk=lambda r:cv2.getStructuringElement(2,(2*r+1,)*2)
def resample(P,n=400):
    P=np.float64(P); d=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))]; t=np.linspace(0,d[-1],n); return np.stack([np.interp(t,d,P[:,0]),np.interp(t,d,P[:,1])],1),d[-1]
def normals(P): d=np.gradient(P,axis=0); d/=np.hypot(*d.T)[:,None]; return np.stack([-d[:,1],d[:,0]],1)
def centre(M,P,w,n=400,rounds=4):
    """the middle of a band and half its width all along, from a rough line and its mask"""
    P,_=resample(P,n); hw=np.full(n,w,float)
    for r in range(rounds):
        P=np.stack([g1(P[:,k],n/70,mode='nearest') for k in(0,1)],1); P,_=resample(P,n); N=normals(P); t=np.linspace(-1.7,1.7,81)*w; X=P[:,None,:]+N[:,None,:]*t[None,:,None]; v=mc(M,[X[...,1],X[...,0]],order=1,mode='nearest')>.5
        run=np.zeros_like(v); k=40; near=np.abs(t)<w*.6
        for i in range(n):
            if not v[i,near].any(): continue
            c=np.where(v[i])[0]; s=np.split(c,np.where(np.diff(c)>2)[0]+1); b=max(s,key=lambda q:len(q)-abs(q.mean()-k)*.5); run[i,b]=True
        ok=run.sum(1)>4; m=np.where(ok,(run*t).sum(1)/np.maximum(run.sum(1),1),np.nan); q=np.where(ok,run.sum(1)*(t[1]-t[0])/2,np.nan); x=np.arange(n); m=np.interp(x,x[ok],m[ok]); q=np.interp(x,x[ok],q[ok]); from scipy.signal import medfilt; m=g1(medfilt(m,31),8,mode='nearest'); q=g1(medfilt(q,41),10,mode='nearest'); P=P+N*m[:,None]; hw=q
    return P,hw
def masked(key,I,pts,neg,pick=None):
    H,W=I.shape[:2]; e=sam.embed(key,I); x=[p[0] for p in pts]; y=[p[1] for p in pts]; b=(max(0,min(x)-30)/W,max(0,min(y)-30)/H,(max(x)+30)/W,(max(y)+30)/H); best=None
    for i in range(3):
        j,iou=sam.mask(e,[(p[0]/W,p[1]/H) for p in pts+neg],[1]*len(pts)+[0]*len(neg),box=b,pick=i); s=sig(j); c=np.mean([s[int(p[1]),int(p[0])]>.5 for p in pts]); o=np.mean([s[int(p[1]),int(p[0])]>.5 for p in neg]) if neg else 0; sc=float(iou[i])*c-o
        if best is None or sc>best[0]: best=(sc,s,c,o)
    print(key,[round(float(best[i]),2) for i in(0,2,3)]); return best[1]
def unroll(I,P,hw,per=None,vv=1.3,tall=80):
    """rows: across the band (-vv..vv half widths), columns: along it, one dot a dot"""
    _,L=resample(P,len(P)); n=int(round(L)) if per is None else per; Q,_=resample(P,n); h=np.interp(np.linspace(0,1,n),np.linspace(0,1,len(hw)),hw); N=normals(np.stack([g1(Q[:,k],3,mode='nearest') for k in(0,1)],1)); v=np.linspace(-vv,vv,tall); X=Q[None]+N[None]*(h[None,:]*v[:,None])[...,None]; I=I.astype(np.float32); I=I if I.ndim==3 else I[...,None]
    return np.dstack([mc(I[...,k],[X[...,1],X[...,0]],order=1,mode='nearest') for k in range(I.shape[2])]).astype(np.float32)
def place(shape,P,hw,box=None):
    """for every dot of the picture: how far along the line (0..1) and how far across (in half widths)"""
    H,W=shape; Q,L=resample(P,3000); N=normals(np.stack([g1(Q[:,k],20,mode='nearest') for k in(0,1)],1)); h=np.interp(np.linspace(0,1,3000),np.linspace(0,1,len(hw)),hw); from scipy.spatial import cKDTree
    yy,xx=np.mgrid[:H,:W]; X=np.stack([xx.ravel(),yy.ravel()],1).astype(float); d,i=cKDTree(Q).query(X,distance_upper_bound=float(h.max()*2.5)); s=np.full(H*W,-1.); v=np.full(H*W,9.); ok=np.isfinite(d)&(i<3000); D=X[ok]-Q[i[ok]]; s[ok]=i[ok]/2999; v[ok]=(D*N[i[ok]]).sum(1)/h[i[ok]]; return s.reshape(H,W),v.reshape(H,W),L
DISP=lambda L,ox,oy,k,x0,y0:[((x-ox)/k+x0,(y-oy)/k+y0) for x,y in L]
RUBYN=DISP([(733,45),(712,90),(708,140),(718,190),(740,240),(775,295),(820,345),(880,383),(940,402),(1000,410),(1060,402),(1120,378),(1180,335),(1225,285),(1262,230),(1290,180),(1301,130),(1290,90)],676,0,.65,600,360)
EMERN=DISP([(1410,80),(1392,105),(1384,150),(1392,200),(1412,240),(1445,280),(1490,318),(1545,342),(1610,360),(1680,364),(1745,352),(1800,330),(1850,295),(1895,250),(1930,205),(1948,160),(1950,125)],1352,0,.65,600,360)
CRYB=DISP([(205,975),(187,930),(178,880),(180,830),(190,780),(208,735),(235,690),(270,640),(310,600),(350,575),(385,565),(410,570)],0,468,1.05,760,1360)
EMEB=DISP([(1170,955),(1145,915),(1140,870),(1155,810),(1180,760),(1215,705),(1255,655),(1300,610),(1345,575),(1375,565)],966,468,1.05,760,1360)
LAV=[(484,977),(510,993),(540,1012),(580,1040),(620,1065),(650,1087),(668,1100)]
CRYN=DISP([(80,68),(52,95),(42,150),(52,200),(75,235),(125,285),(180,318),(240,340),(310,352),(380,350),(450,325),(520,285),(560,240),(590,190),(601,150),(600,120)],0,0,.65,600,360)
SRC={'crystal-n':('real-btb07','btb-07',CRYN,22,[(1000,600),(1000,1050),(600,750),(1300,1050)]),'ruby-n':('real-btb08','btb-08',RUBYN,26,[(1000,600),(1000,1100),(620,700),(1300,1100)]),'emerald-n':('real-btb09','btb-09',EMERN,24,[(1000,600),(1000,1050),(600,750),(1300,1050)]),'crystal-b':('real-btb07','btb-07',CRYB,22,[(1100,1650),(900,1600),(1000,1900)]),'emerald-b':('real-btb09','btb-09',EMEB,22,[(1100,1650),(900,1600),(1050,1850)]),
 'lavender':('real-aq04','aquarelle-rivi-04',LAV,12,[(560,980),(560,1080),(700,1050),(460,1010)]),'pink':('real-aq04','aquarelle-rivi-10',LAV,12,[(560,980),(560,1080),(700,1050),(460,1010)]),'white':('real-aq04','aquarelle-rivi-07',LAV,12,[(560,980),(560,1080),(700,1050),(460,1010)])}
def source(n):
    key,f,line,w,neg=SRC[n]; I=cv2.imread(f'q/orig/{f}.jpg'); M=masked(key,cv2.imread('q/orig/aquarelle-rivi-04.jpg') if key=='real-aq04' else I,line,neg); P,hw=centre(M,line,w); return I,M,P,hw
if __name__=='__main__':
    V=[]
    for n in SRC:
        I,M,P,hw=source(n); np.savez(f'r25/real/{n}.npz',P=P,hw=hw); U=unroll(I,P,hw); a=unroll(M,P,hw); print(n,'long',U.shape[1],'half',round(hw.min(),1),round(np.median(hw),1),round(hw.max(),1)); w=1500; k=w/U.shape[1]; Z=cv2.resize(U,(w,80),interpolation=cv2.INTER_CUBIC).clip(0,255).astype(np.uint8); Y=cv2.cvtColor((cv2.resize(a,(w,80)).clip(0,1)*255).astype(np.uint8),cv2.COLOR_GRAY2BGR)
        for i in range(1,20): cv2.line(Z,(w*i//20,0),(w*i//20,8),(255,255,0),1); cv2.putText(Z,str(i*5),(w*i//20+2,9),0,.32,(255,0,0),1,16)
        cv2.putText(Z,n,(3,74),0,.45,(255,255,255),1,16); V+=[Z,Y]
    cv2.imwrite('q/strips.jpg',np.vstack(V),[1,92])
