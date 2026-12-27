"""Fingers, nails and strays the first cut of a ring's hand missed: python3 r25/fingers.py [write]   (w1/a -> q/look1.jpg; write: w1/a, the old one kept as w1/a-before16)"""
import sys; sys.path[:0]=['../models','w1','py','.']
import cv2,numpy as np,os,shutil,sam
from arm import photo
P=lambda s:[tuple(float(v)/100 for v in q.split(',')) for q in s.split()]
ADD={'blush-cluster-ring':[('58,43 66,33 72,26 53,47.5','50,40 65,22 76,33 61,49.5 45,47 40,40'),('47.3,49.3 50.5,51','46,47 52,44 49,56'),('55.5,53.3','58,52 54,55.5')],
'chevron-whisper-ring':[('68.5,49.6 73,46 62.7,53.3','62.7,46.7 80,45 60,48 78,53 40,75')],
'lilac-papillon-ring':[('29.6,40.9 36,43.5 41.5,46','29.6,36 20.9,43.5 31,45.5 45,38 38,51 65,70')],
'asscher-solitaire-ring':[('33,43 39.7,47 45,50.6','30,46 37,51 33,38 60,65 45,45'),('40.3,36.5 47,38.5','38,33 33,40 60,60'),('33.5,40.4 39,42','30,38 36,37 33,44 60,60'),('31.6,52.6 37,55','28,50 33,58 60,70')],
'pave-wrap-ring':[('38,24 42,28','34,22 38,32 45,22 60,60'),('27.8,31.7 32,34','24,30 30,38 34,29 60,60'),('25.7,38.3 30,41','22,38 27,45 60,60'),('26,50.2 30,55','22,50 26,58 34,49 60,70')]}
IN={'blush-cluster-ring':'45.8,47.5 49,47 55,50 57,54.5 45.8,51','chevron-whisper-ring':'55,52 70,43 80,41 80,48 66,56 58,58','lilac-papillon-ring':'23,36 32,38 45,44 50,49 46,51 40,50 30,46 23,43','asscher-solitaire-ring':'28,34 45,34 55,45 50,56 44,57 28,57','pave-wrap-ring':'20,20 45,20 45,30 32,58 20,58'}
SHUT={'chevron-whisper-ring':'55,51 63,51 66,57 60,60 54,58','blush-cluster-ring':'46,47.5 52,44 57,48 57,55 50,54 46,51','lilac-papillon-ring':'43.5,44.5 50,43.5 53,46 50,53 44,54 41,50'}
DRAW={'blush-cluster-ring':'49.3,46.9 54.2,41.2 59.3,35.8 65.6,29 69.6,25.1 71.9,23.6 73.6,23.9 74.6,26 74,29 70.8,34 66.2,40 61.3,46 56.8,52.3 53,52 50,49'}
FILL={'lilac-papillon-ring':'71,97.3 92,97.3 93.4,100.5 71,100.5'}
OFF={'rose-verdant-band':'-1,74 15,75 16,79 12.5,84.5 6,91 0,97 -1,97','cushion-solitaire-ring':'93.5,50 93.5,68 96.2,83 98.2,91 99.4,97 101,97 101,50','tubogas-dome-ring':'84.5,60 84.9,66 88.5,71.5 92,71 90,60'}
KEEP={'rose-verdant-band':('50,60 40,70 30,78 20,87 10,96','7,72 11,78 5,85 25,65 50,85')}
if __name__=='__main__':
    T=[]; os.makedirs('w1/a-before16',exist_ok=True)
    for h in [*ADD,*KEEP,*OFF,'star-point-band']:
        b=f'w1/a-before16/{h}.png'
        if not os.path.exists(b): shutil.copy(f'w1/a/{h}.png',b)
        a=cv2.imread(b,0).astype(np.float32)/255; H,W=a.shape; I=photo(h); e=sam.embed(h,I); pic=cv2.resize(I,(W,H)) if I.shape[:2]!=(H,W) else I
        def mask(p,n): p,n=P(p),P(n); m,iou=sam.mask(e,p+n,[1]*len(p)+[0]*len(n)); m=1/(1+np.exp(-m)); m=cv2.resize(m.astype(np.float32),(W,H),interpolation=cv2.INTER_LINEAR); m=(cv2.GaussianBlur(cv2.morphologyEx((m>.5).astype(np.uint8),cv2.MORPH_OPEN,cv2.getStructuringElement(2,(7,7))).astype(np.float32),(0,0),1.8)>.5).astype(np.float32); return cv2.GaussianBlur(m,(0,0),1.),float(iou.max())
        new=a.copy(); say=[]
        poly=lambda t:cv2.GaussianBlur(cv2.fillPoly(np.zeros((H,W),np.uint8),[np.int32([(x*W,y*H) for x,y in P(t)])],255),(0,0),1).astype(np.float32)/255
        for p,n in ADD.get(h,[]): m,i=mask(p,n); say.append((round(i,2),int((m>.5).sum()))); new=np.maximum(new,m*poly(IN[h]))
        if h in KEEP: m,i=mask(*KEEP[h]); say.append(round(i,2)); x=np.mgrid[:H,:W][1]/W; w=np.clip((.42-x)/.06,0,1); new=new*(1-w)+np.minimum(new,m)*w
        if h in OFF: new*=1-poly(OFF[h])
        if h in SHUT: k=cv2.morphologyEx((new>.5).astype(np.uint8),cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(41,41))).astype(np.float32); new=np.maximum(new,cv2.GaussianBlur(k,(0,0),1)*poly(SHUT[h]))
        if h in DRAW:
            q=np.array(P(DRAW[h])+P(DRAW[h])[:1])*[W,H]; t=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))]; from scipy.interpolate import CubicSpline; c=CubicSpline(t,q)(np.linspace(0,t[-2],400)); g=np.zeros((H*4,W*4),np.uint8); cv2.fillPoly(g,[np.int32(c*4)],255); new=np.maximum(new,cv2.GaussianBlur(cv2.resize(g,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255,(0,0),.9))
        if h in FILL: new=np.maximum(new,poly(FILL[h]))
        if h=='star-point-band':      # this outline lay beside her hand: moved to where the photograph's edges are
            L=cv2.GaussianBlur(cv2.cvtColor(pic.astype(np.float32)/255,cv2.COLOR_BGR2LAB),(0,0),1.6); g=np.sqrt(sum(cv2.Sobel(L[...,k],cv2.CV_32F,1,0)**2+cv2.Sobel(L[...,k],cv2.CV_32F,0,1)**2 for k in range(3))); c=max(cv2.findContours((new>.5).astype(np.uint8),0,1)[0],key=len)[:,0]; c=c[(c[:,1]<H-30)&(c[:,1]>10)]
            best=max((np.minimum(g[np.clip(c[:,1]+dy,0,H-1),np.clip(c[:,0]+dx,0,W-1)],60).mean(),dx,dy) for dx in range(-6,30) for dy in range(-14,15)); say.append(best); new=cv2.warpAffine(new,np.float32([[1,0,best[1]],[0,1,best[2]]]),(W,H),borderMode=cv2.BORDER_REPLICATE)
        q,l,st,_=cv2.connectedComponentsWithStats((new<.5).astype(np.uint8)); [new.__setitem__(l==k,1.) for k in range(1,q) if st[k,4]<700]
        k=(cv2.morphologyEx((new>.5).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((9,9),np.uint8))>0)&(new<.5); new=np.where(k,np.maximum(new,cv2.GaussianBlur(k.astype(np.float32),(0,0),1.2)),new)
        n_,l,st,_=cv2.connectedComponentsWithStats((new>.4).astype(np.uint8)); new=new*(cv2.dilate((l==1+int(np.argmax(st[1:,4]))).astype(np.uint8),np.ones((5,5)))>0)
        print(h,say)
        if 'write' in sys.argv: cv2.imwrite(f'w1/a/{h}.png',(new*255).round().astype(np.uint8))
        v=pic.astype(np.float32); m=new[...,None]; v=v*m+(v*.35+np.float32([200,120,60])*.65)*(1-m); ys,xs=np.where(new>.5); x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max(); v=v[max(0,y0-20):y1,max(0,x0-20):x1]; s=600/max(v.shape[:2]); v=cv2.resize(v,None,fx=s,fy=s,interpolation=cv2.INTER_AREA); o=np.full((604,604,3),255,np.uint8); o[:v.shape[0],:v.shape[1]]=v; cv2.putText(o,h,(4,595),0,.6,(0,0,200),1); T.append(o)
    T+=[np.full((604,604,3),255,np.uint8)]*(8-len(T)); cv2.imwrite('q/look1.jpg',np.vstack([np.hstack(T[:4]),np.hstack(T[4:8])]),[1,90])
