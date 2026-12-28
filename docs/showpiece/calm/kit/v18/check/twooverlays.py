"""PYTHONPATH=py python3 q/twooverlays.py <out.jpg> <old folder> <new folder> <zoom> <handle>@x0,y0,x1,y1 ...   an overlay before (above) and after (below) on her"""
import cv2,json,sys,numpy as np
her=cv2.imread('on/her.png')[:,:,:3].astype(np.float32)
def on(folder,h,box,k):
    im=her.copy(); O=cv2.imread(f'{folder}/{h}.png',-1).astype(np.float32); x,y=json.load(open(f'{folder}/{h}.json'))['at']; a=O[...,3:]/255; e,r=a.shape[:2]; im[y:y+e,x:x+r]=im[y:y+e,x:x+r]*(1-a)+O[...,:3]*a
    x0,y0,x1,y1=[round(v*50) for v in box]; return cv2.resize(im[y0:y1,x0:x1].clip(0,255).astype(np.uint8),None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC)
R=[]; o,a,b,k=sys.argv[1],sys.argv[2],sys.argv[3],float(sys.argv[4])
for x in sys.argv[5:]: h,q=x.split('@'); q=[float(v) for v in q.split(',')]; R.append(cv2.vconcat([on(a,h,q,k),on(b,h,q,k)]))
o_=cv2.hconcat(R); cv2.imwrite(o,o_,[1,92]); print(o_.shape)
