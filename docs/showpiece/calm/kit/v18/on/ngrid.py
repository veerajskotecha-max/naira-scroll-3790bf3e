"""Necklaces on her, near, under her hand, with a grid in cm of her photo: PYTHONPATH=py python3 on/ngrid.py <out> <per row> <px a cm> <x0,y0,x1,y1> [from=on/nk] [box=…] [nohand] <handle[~Colour] | handle~n@x0,y0,x1,y1 (thousandths of a shop photo)> ..."""
import cv2,json,sys,os,numpy as np
o,n,px=sys.argv[1],int(sys.argv[2]),float(sys.argv[3]); box=[float(v) for v in sys.argv[4].split(',')]; A=sys.argv[5:]; d='on/nk'; hand=True; grid=True
B0=cv2.imread('on/her.png').astype(np.float32); hd=cv2.imread('on/hand.png',-1).astype(np.float32); T=[]; s=px/50
for a in A:
    if a.startswith('from='): d=a[5:]; continue
    if a.startswith('box='): box=[float(v) for v in a[4:].split(',')]; continue
    if a=='nohand': hand=False; continue
    if a=='nogrid': grid=False; continue
    if '@' in a:
        h,q=a.split('@'); f=f'on/full/{h}.jpg'; I=cv2.imread(f if os.path.exists(f) else f'../ref/img/{h}.jpg'); q=[float(v)/1000*I.shape[1] for v in q.split(',')]; c=I[int(q[1]):int(q[3]),int(q[0]):int(q[2])]; W,H=int((box[2]-box[0])*px),int((box[3]-box[1])*px); r=min(W/c.shape[1],H/c.shape[0]); c=cv2.resize(c,(int(c.shape[1]*r),int(c.shape[0]*r)),interpolation=cv2.INTER_AREA if r<1 else cv2.INTER_CUBIC); z=np.full((H,W,3),255,np.uint8); z[:c.shape[0],:c.shape[1]]=c; cv2.putText(z,h,(6,18),0,.55,(255,255,255),3,16); cv2.putText(z,h,(6,18),0,.55,(0,0,170),1,16); T.append(z); continue
    W=cv2.imread(f'{d}/{a}.png',-1).astype(np.float32); x,y=json.load(open(f'{d}/{a}.json'))['at']; B=B0.copy(); e=min(len(B)-y,len(W)); r=min(B.shape[1]-x,W.shape[1]); al=W[:e,:r,3:]/255; B[y:y+e,x:x+r]=B[y:y+e,x:x+r]*(1-al)+W[:e,:r,:3]*al
    if hand: m=min(len(hd),len(B)); w=min(hd.shape[1],B.shape[1]); al=hd[:m,:w,3:]/255; B[:m,:w]=B[:m,:w]*(1-al)+hd[:m,:w,:3]*al
    x0,y0,x1,y1=box; M=np.float32([[s,0,-x0*px],[0,s,-y0*px]]); c=cv2.warpAffine(B,M,(int((x1-x0)*px),int((y1-y0)*px)),flags=cv2.INTER_CUBIC if s>1 else cv2.INTER_AREA,borderMode=cv2.BORDER_REPLICATE).clip(0,255).astype(np.uint8).copy()
    if grid:
        for k in range(int(np.ceil(x0)),int(x1)+1): X=int((k-x0)*px); cv2.line(c,(X,0),(X,8),(60,60,255),1); cv2.putText(c,str(k),(X+2,c.shape[0]-6),0,.42,(255,255,255),3,16); cv2.putText(c,str(k),(X+2,c.shape[0]-6),0,.42,(0,0,200),1,16); cv2.line(c,(X,c.shape[0]-4),(X,c.shape[0]),(60,60,255),1)
        for k in range(int(np.ceil(y0)),int(y1)+1): Y=int((k-y0)*px); cv2.line(c,(0,Y),(8,Y),(60,60,255),1); cv2.putText(c,str(k),(10,Y+4),0,.42,(255,255,255),3,16); cv2.putText(c,str(k),(10,Y+4),0,.42,(0,0,200),1,16)
    c=c.astype(np.uint8); cv2.putText(c,a,(6,18),0,.55,(255,255,255),3,16); cv2.putText(c,a,(6,18),0,.55,(0,0,170),1,16); T.append(c)
R=[np.hstack(T[i:i+n]) for i in range(0,len(T),n)]; w=max(r.shape[1] for r in R); G=np.vstack([np.hstack([r,np.full((r.shape[0],w-r.shape[1],3),255,np.uint8)]) for r in R]); cv2.imwrite(o,G,[1,92]); print(G.shape)
