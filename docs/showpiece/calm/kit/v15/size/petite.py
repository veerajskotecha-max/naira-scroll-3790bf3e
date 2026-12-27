"""The Petite Riviere at the 2 mm the shop states: its own photographed stones, smaller and more of them (set/true.py). PYTHONPATH=py:w1:set:. python3 r23/petite.py look|make"""
import sys; sys.path[:0]=['w1','py','.','set']
import cv2,numpy as np
from band import Band
from look import src
h='petite-riviere-bracelet'; Z=2; I=cv2.imread('../stones/all/petite-riviere-bracelet__2.jpg'); H,W=I.shape[:2]
if sys.argv[1]=='look':
    m=cv2.imread(f'w1/m/{h}.png',0); print(I.shape,m.shape,(m>127).sum()); cv2.imwrite(f'hi/full_{h}-worn.jpg',cv2.resize(I,None,fx=Z,fy=Z,interpolation=cv2.INTER_CUBIC),[1,97])
    ys,xs=np.where(m>127); x0,x1,y0,y1=xs.min()-20,xs.max()+20,ys.min()-20,ys.max()+20; c=I[max(0,y0):y1,max(0,x0):x1].copy(); q=m[max(0,y0):y1,max(0,x0):x1]; c2=c.copy(); c2[q<127]=c2[q<127]//3; cv2.imwrite('q/look2.jpg',cv2.resize(np.vstack([c,c2]),None,fx=2.4,fy=2.4,interpolation=cv2.INTER_CUBIC)); print(x0,x1,y0,y1)
P=np.array([[376,608],[395,614],[443,638],[484,658],[526,681],[590,719],[630,744],[655,764],[674,786],[683,806]],np.float32)
def mask():
    big=cv2.resize(I,None,fx=Z,fy=Z,interpolation=cv2.INTER_CUBIC); L=cv2.cvtColor(big.astype(np.float32)/255,cv2.COLOR_BGR2LAB); z=np.zeros(big.shape[:2],np.uint8); cv2.polylines(z,[(P*Z).round().astype(np.int32)],False,255,int(23*Z)); far=cv2.dilate(z,np.ones((25,25))); far=(cv2.dilate(far,np.ones((25,25)))>0)&(far==0)
    a=cv2.imread(f'w1/a/{h}.png',0); a=cv2.resize(a,(W*Z,H*Z))>200; ok=(far&a).astype(np.float32); s=(0,0); bg=cv2.GaussianBlur(L*ok[...,None],s,22*Z)/np.maximum(cv2.GaussianBlur(ok,s,22*Z),1e-4)[...,None]
    d=np.linalg.norm(L-bg,axis=2); q=((d>13)&(z>0)).astype(np.uint8); q=cv2.morphologyEx(q,cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(11,11))); n,l,st,_=cv2.connectedComponentsWithStats(q); q=(l==1+np.argmax(st[1:,4])).astype(np.uint8); q=cv2.morphologyEx(q,cv2.MORPH_OPEN,cv2.getStructuringElement(2,(9,9)))
    return big,cv2.GaussianBlur(q.astype(np.float32),(0,0),1.2)
big,q=mask(); cv2.imwrite('cut/petite-riviere-mask.png',(q*255).astype(np.uint8)); b=Band(q); s,U=b.strip(big,k=2.,over=1.5,room=10); mm,_=b.strip((q*255).astype(np.uint8),k=2.,over=1.5,room=10)
e=cv2.GaussianBlur(cv2.cvtColor(s,cv2.COLOR_BGR2LAB).astype(np.float32),(0,0),2.); c=s.shape[0]//2; r=int(b.half*2*.5); core=np.linalg.norm(e[c-r:c+r].mean(0)-0,axis=1); 
print('half',b.half,'from',b.from_,'to',b.to)
if sys.argv[1]=='look':
    v=cv2.resize(np.vstack([s,cv2.cvtColor(mm,cv2.COLOR_GRAY2BGR)]),None,fx=1.4,fy=1.4,interpolation=cv2.INTER_CUBIC)
    for u in range(int(b.from_//20)*20,int(b.to)+1,20): x=int((u-U[0])*2*1.4); cv2.line(v,(x,0),(x,8),(0,0,255),2); cv2.putText(v,str(u),(x+3,14),0,.5,(0,0,255),1,16)
    w=v.shape[1]//2; cv2.imwrite('q/look2.jpg',np.vstack([v[:,:w],v[:,w:2*w]]),[1,92]); print(v.shape)
if sys.argv[1]=='make':
    import importlib.util; sp=importlib.util.spec_from_file_location('tr','set/true.py'); t=importlib.util.module_from_spec(sp); sp.loader.exec_module(t)
    J=[-380,-370,-352,-324,-289,-250,-208,-161,-116,-66,-16,33.5,83,132.5,180,221.5,260,289.5,311,333,356,384]
    print(t.make(h,dict(f=f'hi/full_{h}-worn.jpg',m='cut/petite-riviere-mask.png',top=J,bot=J,along=.62,across=.62)))
