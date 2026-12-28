"""Verdant Cushion Studs in the metal they are sold in: her second photograph (silver, as the studio's) stands first, the one in gold goes; the try-on is cut from it too.
PYTHONPATH=py:../models python3 r25/verdant.py   (again after r22/chain.sh)"""
import cv2,numpy as np,json,sys,os; sys.path[:0]=['../models']; import sam
R=.29298; f='app3/public/p/tw-e4.webp'; keep='r25/v/tw-e4-first.webp'
if not os.path.exists(keep): open(keep,'wb').write(open(f,'rb').read())
A=cv2.imread(keep,-1); H,W=A.shape[:2]; w=round(R*W); T=A[:,:w]
S=cv2.imread('app3/public/p/s-058.webp'); y=round(3.31111*900); P=S[y:y+1125]; e=sam.embed('verdant-more',P); h0,w0=P.shape[:2]; b=(402,524,540,646); c=((b[0]+b[2])/2,(b[1]+b[3])/2)
best=None
for i in range(3):
    j,iou=sam.mask(e,[(c[0]/w0,c[1]/h0),((c[0])/w0,(b[1]+16)/h0),((b[0]+16)/w0,c[1]/h0),((b[2]-16)/w0,c[1]/h0),(c[0]/w0,(b[3]-14)/h0)],[1]*5,box=(b[0]/w0,b[1]/h0,b[2]/w0,b[3]/h0),pick=i); s=1/(1+np.exp(-j)); a=(s>.5).sum(); print(i,float(iou[i]),a)
    if a<16000 and (best is None or a>best[0]): best=(a,s)
s=best[1]; q=np.zeros_like(s); q[b[1]-4:b[3]+4,b[0]-4:b[2]+4]=s[b[1]-4:b[3]+4,b[0]-4:b[2]+4]
ys,xs=np.where(q>.5); X0,X1,Y0,Y1=xs.min(),xs.max(),ys.min(),ys.max(); print('stud in the photo',X0,X1,Y0,Y1)
o=T[...,3]>235; yy,xx=np.where(cv2.morphologyEx(o.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3)))>0); x0,x1,y0,y1=xx.min(),xx.max(),yy.min(),yy.max(); print('stud on her',x0,x1,y0,y1)
k=((x1-x0)/(X1-X0)+(y1-y0)/(Y1-Y0))/2; M=np.float32([[-k,0,(x0+x1)/2+k*(X0+X1)/2],[0,k,(y0+y1)/2-k*(Y0+Y1)/2]]) # her ear is the other one, so it is turned round
N=cv2.warpAffine(P,M,(w,H),flags=cv2.INTER_CUBIC).astype(np.float32); m=cv2.warpAffine(q.astype(np.float32),M,(w,H),flags=cv2.INTER_LINEAR); m=np.clip((m-.42)/.3,0,1)
L=cv2.cvtColor(N/255,cv2.COLOR_BGR2LAB); green=np.clip((-L[...,1]-6)/8,0,1); metal=m*(1-green); L[...,1]*=1-.75*metal; L[...,2]=L[...,2]*(1-.75*metal); L[...,0]=np.clip(L[...,0]*(1+.04*metal),0,100); N=np.clip(cv2.cvtColor(L,cv2.COLOR_LAB2BGR)*255,0,255)
sh=cv2.GaussianBlur(cv2.warpAffine(m,np.float32([[1,0,-3],[0,1,5]]),(w,H)),(0,0),7)*.5; al=m+sh*(1-m); C=(N*m[...,None]+np.float32([12,16,24])*(sh*(1-m))[...,None])/np.maximum(al,1e-4)[...,None]
O=A.copy(); O[:,:w]=np.dstack([C,al*255]).round().clip(0,255).astype(np.uint8); cv2.imwrite(f,O,[cv2.IMWRITE_WEBP_QUALITY,92])
G=json.load(open('app3/src/more.json')); src='p/s-058.webp#3.31111,1.25000,4.56111'
for p in G:
    if p['handle']=='verdant-cushion-studs':
        p['her'].update(on=src,near=src,tall=1.25,ar=1.25,fx=.517,fy=.518)
        for x in p['photos']:
            if x['of']=='worn': x.update(src=src,ar=1.25)
json.dump(G,open('app3/src/more.json','w'),ensure_ascii=False,separators=(',',':'))
Z=json.load(open('app3/src/also.json')); Z.pop('verdant-cushion-studs',None); json.dump(Z,open('app3/src/also.json','w'),ensure_ascii=False,separators=(',',':'))
fl=lambda K,b:(K[...,:3]*(K[...,3:]/255.)+b*(1-K[...,3:]/255.)).astype(np.uint8); cv2.imwrite('q/verd2.jpg',np.hstack([cv2.resize(fl(K,z),(500,500),interpolation=cv2.INTER_CUBIC) for K,z in ((T,240),(O[:,:w],240),(O[:,:w],60))]))
