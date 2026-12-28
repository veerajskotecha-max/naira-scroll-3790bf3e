"""Bracelets on her, near, with a grid in cm of her photo; before each the shop's worn photo where asked: PYTHONPATH=py python3 on/wgrid.py <out> <per row> <px a cm> <x0,y0,x1,y1> <handle[~Colour]> ...   (from=<folder> takes them from there)"""
import cv2,json,sys,numpy as np
o,n,px=sys.argv[1],int(sys.argv[2]),float(sys.argv[3]); box=[float(v) for v in sys.argv[4].split(',')]; A=sys.argv[5:]; d='on/w'
B0=cv2.imread('on/both.png').astype(np.float32); T=[]; s=px/50
for a in A:
    if a.startswith('from='): d=a[5:]; continue
    if a.startswith('box='): box=[float(v) for v in a[4:].split(',')]; continue
    if '@' in a: # a part of a shop photo: handle~n@x0,y0,x1,y1 in thousandths
        h,q=a.split('@'); I=cv2.imread(f'../ref/img/{h}.jpg'); q=[float(v)/1000*I.shape[1] for v in q.split(',')]; c=I[int(q[1]):int(q[3]),int(q[0]):int(q[2])]; H=int((box[3]-box[1])*px); c=cv2.resize(c,(int(c.shape[1]*H/c.shape[0]),H),interpolation=cv2.INTER_CUBIC); cv2.putText(c,a,(6,18),0,.5,(255,255,255),3,16); cv2.putText(c,a,(6,18),0,.5,(0,0,170),1,16); T.append(c); continue
    W=cv2.imread(f'{d}/{a}.png',-1).astype(np.float32); x,y=json.load(open(f'{d}/{a}.json'))['at']; B=B0.copy(); e=min(len(B)-y,len(W)); r=min(B.shape[1]-x,W.shape[1]); al=W[:e,:r,3:]/255; B[y:y+e,x:x+r]=B[y:y+e,x:x+r]*(1-al)+W[:e,:r,:3]*al
    x0,y0,x1,y1=box; M=np.float32([[s,0,-x0*px],[0,s,-y0*px]]); c=cv2.warpAffine(B,M,(int((x1-x0)*px),int((y1-y0)*px)),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).clip(0,255); g=c.copy()
    for k in np.arange(np.ceil(x0*2)/2,x1,.5): X=int((k-x0)*px); cv2.line(g,(X,0),(X,g.shape[0]),(255,255,255) if k%1 else (60,60,255),1); 
    for k in np.arange(np.ceil(y0*2)/2,y1,.5): Y=int((k-y0)*px); cv2.line(g,(0,Y),(g.shape[1],Y),(255,255,255) if k%1 else (60,60,255),1)
    c=(c*.62+g*.38).astype(np.uint8)
    for k in range(int(np.ceil(x0)),int(x1)+1): X=int((k-x0)*px); cv2.putText(c,str(k),(X+3,c.shape[0]-6),0,.55,(255,255,255),3,16); cv2.putText(c,str(k),(X+3,c.shape[0]-6),0,.55,(0,0,200),1,16)
    for k in range(int(np.ceil(y0)),int(y1)+1): Y=int((k-y0)*px); cv2.putText(c,str(k),(3,Y-3),0,.55,(255,255,255),3,16); cv2.putText(c,str(k),(3,Y-3),0,.55,(0,0,200),1,16)
    cv2.putText(c,a,(6,18),0,.55,(255,255,255),3,16); cv2.putText(c,a,(6,18),0,.55,(0,0,170),1,16); T.append(c)
R=[np.hstack(T[i:i+n]) for i in range(0,len(T),n)]; w=max(r.shape[1] for r in R); cv2.imwrite(o,np.vstack([np.hstack([r,np.full((r.shape[0],w-r.shape[1],3),255,np.uint8)]) for r in R]),[1,92]); print([r.shape for r in R])
