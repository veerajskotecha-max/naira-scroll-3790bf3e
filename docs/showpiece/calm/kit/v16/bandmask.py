"""The bracelet itself in her photo, by its difference to the skin round it. PYTHONPATH=py:w1:set:. python3 r25/bandmask.py <handles…> -> r25/m/<h>.png"""
import sys,json; sys.path[:0]=['w1','py','.','set','r25']
import cv2,numpy as np
from strips import photo,GR
from look import AT,X,R
def at(h): return GR[h][1] if h in GR else X.get(h,{}).get('at') or AT[f"{h}:{R[h]['h']}"][:2]
def z(h): j=json.load(open(f'w1/o/{h}.json')); return None
def make(h,th=11,lim=None,reach=3.9):
    I=photo(h); H,W=I.shape[:2]; K=at(h); K=np.array([K[0]*W,K[1]*H]); L=cv2.cvtColor(I.astype(np.float32)/255,cv2.COLOR_BGR2LAB); yy,xx=np.mgrid[:H,:W]
    import os; p=f'w1/a2/{h}.png' if os.path.exists(f'w1/a2/{h}.png') else f'w1/a/{h}.png'; a=cv2.imread(p,0)>127
    # dots to a centimetre: the arm's narrowest chord through the piece is 6.2 cm
    def chord(t):
        d=np.array([np.cos(t),np.sin(t)]); n=0
        for s in (1,-1):
            k=0
            while True:
                x,y=K+d*s*k
                if not(0<=x<W and 0<=y<H) or not a[int(y),int(x)]: break
                k+=1
            n+=k
        return n
    c=min(chord(t) for t in np.linspace(0,np.pi,60)); cm=c/6.2; r=np.hypot(xx-K[0],yy-K[1]); near=(r<reach*cm)&cv2.dilate(a.astype(np.uint8),np.ones((9,9))).astype(bool)
    ok=(near&a).astype(np.float32); s=(0,0)
    for _ in range(4):
        bg=cv2.GaussianBlur(L*ok[...,None],s,.9*cm)/np.maximum(cv2.GaussianBlur(ok,s,.9*cm),1e-4)[...,None]; d=np.linalg.norm((L-bg)*[.8,1,1],axis=2); ok=(near&a&(d<9)).astype(np.float32); ok=cv2.erode(ok,np.ones((5,5)))
    q=((d>th)&near).astype(np.uint8); q=cv2.morphologyEx(q,cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(int(.12*cm)|1,)*2)); q=cv2.morphologyEx(q,cv2.MORPH_OPEN,cv2.getStructuringElement(2,(int(.16*cm)|1,)*2)); n,l,st,ce=cv2.connectedComponentsWithStats(q)
    best=max(range(1,n),key=lambda i: st[i,4]/(1+np.hypot(*(np.argwhere(l==i)[:,::-1]-K).T).min()/(.3*cm))); q=(l==best).astype(np.uint8)
    cv2.imwrite(f'r25/m/{h}.png',cv2.GaussianBlur(q.astype(np.float32)*255,s,.9).round().astype(np.uint8)); return h,round(float(c)),round(float(cm),1),int(q.sum())
if __name__=='__main__':
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(4) as ex:
        for v in ex.map(make,sys.argv[1:]): print(*v)
