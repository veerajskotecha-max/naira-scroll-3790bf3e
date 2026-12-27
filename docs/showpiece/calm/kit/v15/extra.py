"""Further photographs of each piece, 4:5, for the row of photographs: hers in the calm look (w), as they were taken (r), and stills as they were taken (s).
PYTHONPATH=py python3 r24/extra.py [handles]  -> ../all/tile/<handle>-x<n>.png and the sheet q/extra<n>.jpg"""
import cv2,json,numpy as np,sys,os
X=json.load(open('r24/extra.json')); AT=json.load(open('../all/hs3/at.json')); W,H=900,1125
# by eye, in shares of the photo: the middle of the crop (x,y) and how much of the photo's height it takes
C=json.load(open('r24/crop.json')) if os.path.exists('r24/crop.json') else {}
# a strap that kept its old colour, by eye: it becomes cloth like the rest
STRAP={'petite-pear-solitaire-necklace:3':(.88,.45,.99,.78),'petite-riviere-bracelet:1':(.72,.32,.88,.47),'tri-row-baguette-hoops:3':(.78,.68,1,1),'garnet-cable-cuff:2':(.8,.45,.88,.8),'clover-garland-bracelet:3':(.28,.28,.4,.38),'lumiere-solitaire-bracelet:2':(.2,.28,.4,.4),'fine-tennis-bracelet:3':(.18,.45,.34,.52),'orb-cable-cuff:3':(.66,.28,.8,.42),'kiss-knot-bangle:4':(.08,.27,.22,.36),'crystal-baguette-bracelet:3':(.6,.3,.75,.4)}
for k in('navy','noir','pink','rouge','amethyst'): STRAP[f'{k}-baguette-bracelet:3']=STRAP['crystal-baguette-bracelet:3']
def ivory(I,q):
    h,w=I.shape[:2]; x0,y0,x1,y1=[int(v*s) for v,s in zip(q,(w,h,w,h))]; L=cv2.cvtColor(I.astype(np.float32)/255,cv2.COLOR_BGR2LAB); c=np.hypot(L[...,1],L[...,2]); u=np.degrees(np.arctan2(L[...,2],L[...,1]))
    m=np.zeros((h,w),np.float32); m[y0:y1,x0:x1]=((c>41)&(u>54))[y0:y1,x0:x1]; m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((5,5))); m=cv2.GaussianBlur(cv2.dilate(m,np.ones((3,3))),(0,0),1.)[...,None]
    v=np.clip(I[...,2:].astype(np.float32)*1.12,0,236)*np.float32([.955,.98,.992]); return (I*(1-m)+v*m).round().clip(0,255).astype(np.uint8)
def make(h,n,t,i):
    f=f'{h}:{i}'; I=cv2.imread(f'../all/hs3/{h}-{i}.png' if t=='w' else f'../stones/all/{h}__{i}.jpg')
    if t=='w' and f in STRAP: I=ivory(I,STRAP[f])
    hh,w=I.shape[:2]; x,y,s=(C.get(f) or [AT[f][0] if t!='s' and f in AT else .5,.5,1]); ch=hh*s; cw=ch*W/H
    if cw>w: cw=w; ch=cw*H/W
    x0=np.clip(x*w-cw/2,0,w-cw); y0=np.clip(y*hh-ch/2,0,hh-ch); k=W/cw; o=cv2.warpAffine(I if k>.8 else cv2.GaussianBlur(I,(0,0),.42/k),np.float32([[k,0,-x0*k],[0,k,-y0*k]]),(W,H),flags=cv2.INTER_CUBIC if k>1 else cv2.INTER_AREA,borderMode=cv2.BORDER_REPLICATE)
    cv2.imwrite(f'../all/tile/{h}-x{n}.png',o); return o
if __name__=='__main__':
    only=sys.argv[1:]; o=[]
    for h,v in X.items():
        if only and h not in only: continue
        for n,(t,i) in enumerate(v):
            q=cv2.resize(make(h,n+1,t,i),(160,200),interpolation=cv2.INTER_AREA); cv2.putText(q,f'{h[:21]} {t}{i}',(2,196),0,.32,(0,0,220),1,16); o.append(q)
    n=13; m=len(o)
    while len(o)%n: o.append(np.full((200,160,3),255,np.uint8))
    R=[np.hstack(o[i:i+n]) for i in range(0,len(o),n)]
    for j in range(0,len(R),8): cv2.imwrite(f'q/extra{j//8}.jpg',np.vstack(R[j:j+8]),[1,90])
    print(m,'pictures',(len(R)+7)//8,'sheets')
