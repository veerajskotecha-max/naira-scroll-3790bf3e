"""PYTHONPATH=py python3 q/earbig.py <out> <per row> <height> <handle> ...   the shop's close photo | the shop's photo of her | the earring on her as packed now (110 dots a cm)"""
import cv2,json,sys,os,numpy as np
OUT,N,HH=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); L=json.load(open('app3/src/lay.json')); R=json.load(open('../all/roles.json')); HER=cv2.imread('on/her.png').astype(np.float32); K=110
def layer(l):
    f,_,q=l['src'].partition('#'); I=cv2.imread('app3/public/'+f,-1); H,W=I.shape[:2]; I=I if I.shape[2]==4 else np.dstack([I,np.full((H,W),255,np.uint8)])
    if q: x,y,w,h=[float(k) for k in q.split(',')]; I=I[round(y*H):round((y+h)*H),round(x*W):round((x+w)*W)]
    return I[:,::-1] if l.get('flip') else I
def on(h,pad=.7,key=None):
    l=L.get(h+'/ear') or L[key or h]; I=layer(l).astype(np.float32); x,y,w,t=l['at']; big=cv2.resize(HER,None,fx=K/50,fy=K/50,interpolation=cv2.INTER_CUBIC); al=I[...,3:]/255; pre=np.dstack([I[...,:3]*al,al]); s=w*K/I.shape[1]
    if s<1: pre=cv2.resize(pre,None,fx=s,fy=s,interpolation=cv2.INTER_AREA); A=np.float32([[1,0,x*K],[0,1,y*K]])
    else: A=np.float32([[s,0,x*K],[0,s,y*K]])
    if l.get('turn'): R_=cv2.getRotationMatrix2D(((x+w/2)*K,(y+t/2)*K),-l['turn'],1.); A=(np.vstack([R_,[0,0,1]])@np.vstack([A,[0,0,1]]))[:2].astype(np.float32)
    P=cv2.warpAffine(pre,A,big.shape[1::-1],flags=cv2.INTER_CUBIC); a=P[...,3:].clip(0,1); V=P[...,:3].clip(0,255)+big*(1-a); ys,xs=np.where(a[...,0]>.4); x0,x1,y0,y1=xs.min()/K,(xs.max()+1)/K,ys.min()/K,(ys.max()+1)/K; m=max(x1-x0,y1-y0,1.6)+2*pad; cx,cy=(x0+x1)/2,(y0+y1)/2; X0=int(max(0,cx-m/2)*K); Y0=int(max(0,cy-m/2)*K); c=V[Y0:Y0+int(m*K),X0:X0+int(m*K)].clip(0,255).astype(np.uint8); return c,(x1-x0,y1-y0)
def lay(I): s=HH/I.shape[0]; return cv2.resize(I,None,fx=s,fy=s,interpolation=cv2.INTER_AREA if s<1 else cv2.INTER_CUBIC)
if __name__=='__main__':
    T=[]
    for a in sys.argv[4:]:
        h=a.split('~')[0]; r=R[h]; P=[]
        for k in ('c','h'):
            if r.get(k) is not None:
                I=cv2.imread(f'../ref/img/{h}~{r[k]}.jpg'); P.append(lay(I))
        c,(w,t)=on(h,key=a); P.append(lay(c)); p=np.hstack(P); b=np.full((18,p.shape[1],3),255,np.uint8); cv2.putText(b,f'{a}  on her {w*10:.0f} x {t*10:.0f} mm',(3,13),0,.45,(0,0,160),1,16); T.append(np.vstack([b,p]))
    rows=[]; w=max(sum(t.shape[1]+6 for t in T[i:i+N]) for i in range(0,len(T),N))
    for i in range(0,len(T),N):
        r=np.hstack([np.hstack([t,np.full((t.shape[0],6,3),255,np.uint8)]) for t in T[i:i+N]]); rows.append(np.hstack([r,np.full((r.shape[0],w-r.shape[1],3),255,np.uint8)]))
    cv2.imwrite(OUT,np.vstack(rows),[1,90]); print(np.vstack(rows).shape)
