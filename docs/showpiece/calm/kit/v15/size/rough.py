"""Which arms' edges waver: the farthest the outline steps away from its own smooth course, in mm, away from the piece and the picture's edge."""
import json,cv2,numpy as np,glob,os,sys
from scipy.ndimage import gaussian_filter1d as g
o=[]
for f in sorted(glob.glob('w1/o/*.png')):
    h=os.path.basename(f)[:-4]; J=json.load(open(f[:-3]+'json'))
    if J.get('short'): continue
    c=cv2.imread(f,-1); H,W=c.shape[:2]; a=(c[...,3]>210).astype(np.uint8); k=np.array(J['at'])*[W,H]; q=max(cv2.findContours(a,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)[0],key=len)[:,0,:].astype(float)
    s=np.stack([g(q[:,i],22,mode='wrap') for i in(0,1)],1); d=np.hypot(*(q-s).T); r=np.hypot(*(q-k).T)/48; ok=(r>4.1)&(r<9)&(q[:,0]>40)&(q[:,1]>40)&(q[:,0]<W-41)&(q[:,1]<H-41); d=np.where(ok,d,0); i=int(d.argmax()); o.append((round(d[i]/4.8,2),h,q[i].round().astype(int).tolist(),c))
o.sort(key=lambda t:-t[0]); print([(a,b) for a,b,_,_ in o[:30]]); T=[]
for a,h,p,c in o[int(sys.argv[1]) if len(sys.argv)>1 else 0:][:24]:
    x,y=p; c=cv2.copyMakeBorder(c,150,150,150,150,cv2.BORDER_CONSTANT); al=c[...,3:]/255.; c=(c[...,:3]*al+np.float32([228,232,236])*(1-al)).astype(np.uint8)[y:y+300,x:x+300].copy(); cv2.putText(c,f'{a} {h[:30]}',(4,294),0,.45,(0,0,200),1,16); T.append(c)
cv2.imwrite('q/look2.jpg',np.vstack([np.hstack(T[i:i+8]) for i in(0,8,16)]),[1,90])
