"""Outlines of the rings (SAM), four to a look: PYTHONPATH=py:../models python3 on/ringmask.py [handles…] -> on/rm/<h>.png (+ <h>-q.png the hanging part), q/rm-*.jpg"""
import sys,os; sys.path[:0]=['on','py','../models']
import cv2,numpy as np,sam,time
from ringview import *
L=sys.argv[1:] or sorted(D); t0=time.time(); O=[]
for k in range(0,len(L),4):
    G=L[k:k+4]; T=np.full((2*S,2*S,3),240,np.uint8); V=[view(h).astype(np.uint8) for h in G]
    for i,v in enumerate(V): T[(i//2)*S:(i//2+1)*S,(i%2)*S:(i%2+1)*S]=v
    E=sam.embed(('ring2-' if sys.argv[1:] else 'ring1-')+'_'.join(h[:16] for h in G),T,3)
    for i,h in enumerate(G):
        for key,end in (('p',''),('q','-q')):
            P=points(h,key)
            if not P: continue
            M=np.zeros((S,S),np.float32); HW=HWof(h); f=lambda p:((i%2+(p[0]+HW)/(2*HW))/2,(i//2+(HW-p[1])/(2*HW))/2)
            for part in P:
                z,iou=sam.mask(E,[f(p) for p in part],[p[2] for p in part]); z=z[(i//2)*S:(i//2+1)*S,(i%2)*S:(i%2+1)*S]; xs=[(p[0]+HW)/(2*HW)*S for p in part if p[2]]; ys=[(HW-p[1])/(2*HW)*S for p in part if p[2]]; g=42; box=np.zeros((S,S),bool); box[max(0,int(min(ys)-g)):int(max(ys)+g),max(0,int(min(xs)-g)):int(max(xs)+g)]=True; M=np.maximum(M,np.clip(z/4+.5,0,1)*box)
            cv2.imwrite(f'on/rm/{h}{end}.png',(M*255).astype(np.uint8)); w=V[i].copy(); u=M>.5; w[u]=(w[u]*.45+np.array([255,60,0])*.55).astype(np.uint8); o=np.hstack([V[i],w])[90:-90]; o=cv2.resize(o,None,fx=.62,fy=.62,interpolation=cv2.INTER_AREA); cv2.putText(o,h+end,(4,14),0,.42,(0,0,200),1,16); O.append(o)
    print(k+len(G),round(time.time()-t0),flush=True)
for k in range(0,len(O),21):
    C=O[k:k+21]
    while len(C)%3: C.append(np.full_like(C[0],255))
    cv2.imwrite(f'q/rm-{k//21}.jpg',np.vstack([np.hstack(C[a:a+3]) for a in range(0,len(C),3)]),[1,90])
