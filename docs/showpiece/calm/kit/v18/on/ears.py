"""Every earring on the new ear, from the pictures the trial has: PYTHONPATH=py python3 on/ears.py <from> <to> <out> [handles]"""
import cv2,json,sys,os,numpy as np
OLD=json.load(open('on/oldher.json')); T=OLD['tryon']; C={h:{'her':v} for h,v in OLD['calm'].items()}; M={p['handle']:p for p in json.load(open('app3/src/more.json'))}
SEAT=json.load(open('on/ears.json')) if os.path.exists('on/ears.json') else {}
HER=cv2.imread('on/her.png').astype(np.float32); PX=50; EAR=(18.0,5.5)
def lobe(h): return (T.get(h) or {}).get('lobe') or ((C.get(h) or {}).get('her') or {}).get('lobe')
def pic(src):
    f,_,q=src.partition('#'); I=cv2.imread('app3/public/'+f,-1); H,W=I.shape[:2]; I=I if I.shape[2]==4 else np.dstack([I,np.full((H,W),255,np.uint8)])
    if q: x,y,w,h=[float(k) for k in q.split(',')]; I=I[round(y*H):round((y+h)*H),round(x*W):round((x+w)*W)]
    return I.astype(np.float32)
H=sorted(set(h for h in C if ((C[h].get('her') or {}).get('lobe')))|{h for h in T if 'lobe' in T[h]})
def put(D,h,K):
    """D: her photo at K dots a cm"""
    l=lobe(h); o=SEAT.get(h,{}); c=pic(l['src']); mir=l.get('side',1)<0; ax,ay=l['at']
    if mir: c=c[:,::-1]; ax=1-ax
    w=l['w']*K*o.get('f',1); s=w/c.shape[1]; al=c[...,3:]/255; pre=np.dstack([c[...,:3]*al,al]); X=EAR[0]+o.get('dx',0); Y=EAR[1]+o.get('dy',0); A=np.float32([[s,0,X*K-ax*w],[0,s,Y*K-ay*w*c.shape[0]/c.shape[1]]]); 
    if s<1: pre=cv2.resize(pre,None,fx=s,fy=s,interpolation=cv2.INTER_AREA); A=np.float32([[1,0,A[0,2]],[0,1,A[1,2]]])
    
    if o.get('turn'): # about the middle of the piece
        a=pre[...,3]>.5; ys,xs=np.where(a); m=np.array([xs.mean(),ys.mean(),1.]); q=A@m; R=cv2.getRotationMatrix2D((float(q[0]),float(q[1])),o['turn'],1.); A=(np.vstack([R,[0,0,1]])@np.vstack([A,[0,0,1]]))[:2].astype(np.float32)
    P=cv2.warpAffine(pre,A,D.shape[1::-1],flags=cv2.INTER_CUBIC); a=P[...,3:].clip(0,1); return P[...,:3].clip(0,255)+D*(1-a)
if __name__=='__main__':
    a,b=int(sys.argv[1]),int(sys.argv[2]); L=sys.argv[4:] or H[a:b]; K=66; big=cv2.resize(HER,None,fx=K/PX,fy=K/PX,interpolation=cv2.INTER_CUBIC); O=[]
    for h in L:
        D=put(big.copy(),h,K); x0,y0,x1,y1=[int(k*K) for k in (15.6,.2,20.6,11.7)]; o=D[y0:y1,x0:x1].clip(0,255).astype(np.uint8).copy(); l=lobe(h); cv2.putText(o,h[:40],(4,o.shape[0]-6),0,.42,(255,255,255),3,16); cv2.putText(o,h[:40],(4,o.shape[0]-6),0,.42,(0,0,200),1,16); O.append(o)
    n=6
    while len(O)%n: O.append(np.full_like(O[0],255))
    cv2.imwrite(sys.argv[3],np.vstack([np.hstack(O[k:k+n]) for k in range(0,len(O),n)]),[1,92]); print(len(H))
