"""PYTHONPATH=py python3 q/onher2.py <out.jpg> <dots a cm> <x0,y0,x1,y1 cm> <key> ...   layers of lay.json drawn on her, side by side"""
import cv2,json,sys,numpy as np
L=json.load(open('app3/src/lay.json')); her=cv2.imread('on/her.png')[:,:,:3]; out=sys.argv[1]; d=float(sys.argv[2]); B=[float(v) for v in sys.argv[3].split(',')]; R=[]
im0=cv2.resize(her,None,fx=d/50,fy=d/50,interpolation=cv2.INTER_CUBIC if d>50 else cv2.INTER_AREA).astype(np.float32)
hand=json.load(open('app3/src/lay.json')).get('hand')
for key in sys.argv[4:]:
    im=im0.copy(); l=L[key]; f,_,q=l['src'].partition('#'); s=cv2.imread('app3/public/'+f,-1).astype(np.float32); x,y,w,h=[float(v) for v in q.split(',')]; H,W=s.shape[:2]
    c=s[round(y*H):round((y+h)*H),round(x*W):round((x+w)*W)]; X,Y,CW,CH=l['at']; c=cv2.resize(c,(round(CW*d),round(CH*d)),interpolation=cv2.INTER_CUBIC).clip(0,255); x0,y0=round(X*d),round(Y*d); r=im[y0:y0+c.shape[0],x0:x0+c.shape[1]]; c=c[:r.shape[0],:r.shape[1]]; a=c[:,:,3:]/255; r[:]=r*(1-a)+c[:,:,:3]*a
    x0,y0,x1,y1=[round(v*d) for v in B]; t=im[y0:y1,x0:x1].clip(0,255).astype(np.uint8).copy(); cv2.putText(t,key,(10,24),0,.7,(255,255,255),3); cv2.putText(t,key,(10,24),0,.7,(0,0,0),1); R.append(t)
cv2.imwrite(out,cv2.hconcat(R),[1,90]); print(out,cv2.hconcat(R).shape)
