"""the large picture of her in each other colour: the shop's own photograph where there is one, else the correction of the try-on laid into the first colour's photograph.
PYTHONPATH=py:r25:q python3 r25/reals.py -> r25/v/out/<h>~<Colour>-s.png and r25/real/focus.json (where in it the piece is)"""
import cv2,numpy as np,json
# photograph, part of it (left, top, right, bottom; None the whole), where the piece is (in the part)
OWN={('bougainvillea-vine-bracelet','Fuchsia'):('bougainvillea--05',None,(.578,.669)),('bougainvillea-vine-bracelet','Violet'):('bougainvillea--06',None,(.594,.612)),
 ('aquarelle-riviere-bracelet','Lavender'):('aquarelle-rivi-04',None,(.446,.65)),('aquarelle-riviere-bracelet','White'):('aquarelle-rivi-07',None,(.446,.65)),('aquarelle-riviere-bracelet','Pink'):('aquarelle-rivi-10',None,(.446,.65)),
 ('baguette-tennis-bracelet','Crystal'):('btb-07',(535,950,1419,2048),(.526,.64)),('baguette-tennis-bracelet','Emerald'):('btb-09',(555,950,1439,2048),(.526,.63)),
 ('baguette-tennis-necklace','Ruby'):('btb-08',None,(.532,.465)),('baguette-tennis-necklace','Emerald'):('btb-09',None,(.532,.435)),
 ('marquise-drop-choker','Silver'):('marquise-drop--06',None,(.505,.418)),('fish-drop-earrings','White'):('fish-drop-earr-05',None,(.493,.375)),('clover-garland-bracelet','White'):('clover-garland-05',None,(.49,.703)),
 ('droplet-open-cuff','Silver'):('droplet-open-c-04',None,(.5,.345)),('kiss-knot-bangle','Silver'):('kiss-knot-bang-04',None,(.543,.66)),('silk-mesh-cuff','Silver'):('silk-mesh-cuff-06',None,(.576,.705)),('triple-coil-wrap-bangle','Silver'):('triple-coil-wr-05',None,(.415,.684)),('linked-trio-ring','Silver'):('linked-trio-ri-04',None,(.532,.51))}
SAMEPHOTO=[('baguette-huggies','Crystal'),('baguette-huggies','Emerald'),('baguette-huggies','Amethyst'),('baguette-eternity-band','Ruby'),('baguette-eternity-band','Amethyst'),('north-star-bangle','Gold')]
def into(h,say):
    """how the try-on picture lies in the photograph it was cut from; then only what changed goes over"""
    T=cv2.imread(f'r25/v/{h}-t.png',-1); N=cv2.imread(f'r25/v/out/{h}~{say}-t.png',-1); S=cv2.imread(f'r25/v/{h}-s.png'); m=cv2.imread(f'r25/v/{h}-t-m.png',0); s=cv2.imread(f'r25/v/{h}-s-m.png',0); G=lambda I:cv2.cvtColor(I[...,:3],cv2.COLOR_BGR2GRAY); box=lambda q:(lambda y,x:(x.min(),y.min(),x.max(),y.max()))(*np.where(q>128)); a,b=box(m),box(s); k=((b[2]-b[0])/(a[2]-a[0])+(b[3]-b[1])/(a[3]-a[1]))/2; M=np.float32([[k,0,(b[0]+b[2])/2-k*(a[0]+a[2])/2],[0,k,(b[1]+b[3])/2-k*(a[1]+a[3])/2]])
    q=cv2.dilate((m>100).astype(np.uint8),np.ones((9,9)))*255; inv=cv2.invertAffineTransform(M); tpl=G(S).astype(np.float32); src=G(T).astype(np.float32); cc=-1
    try: cc,inv2=cv2.findTransformECC(tpl,src,inv.astype(np.float32),cv2.MOTION_AFFINE,(3,300,1e-6),q,3); inv=inv2 if cc>.8 else inv
    except cv2.error as e: print('ecc',e)
    k=1/np.sqrt(abs(np.linalg.det(inv[:,:2]))); pre=lambda I:cv2.GaussianBlur(I.astype(np.float32),(0,0),max(.01,.42/k)) if k<1 else I.astype(np.float32); wp=lambda I:cv2.warpAffine(pre(I),inv,(S.shape[1],S.shape[0]),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP); al=wp(((T[...,3]>200)*1.)); d=(N[...,:3].astype(np.float32)-T[...,:3])
    big=cv2.GaussianBlur(cv2.dilate((np.abs(d).max(2)>5).astype(np.uint8),np.ones((3,3))).astype(np.float32),(0,0),.6); w=np.clip(wp(big),0,1)*np.clip(al,0,1); O=S+wp(d)*w[...,None]; full=wp(N[...,:3]); g=np.clip(wp(np.abs(d).max(2))/60,0,1)*w; O=O*(1-.6*g[...,None])+full*.6*g[...,None]
    if 'eternity' in h:
        from reallay3 import lab,bgr,gild,sm
        L=lab(O.clip(0,255)); near=cv2.GaussianBlur(cv2.dilate((s>90).astype(np.uint8),np.ones((9,9))).astype(np.float32),(0,0),1); O=bgr(gild(L,near*sm(-(L[...,1]-.32*np.minimum(L[...,2],25)),-2.5,3)))
    print(h,say,'fit',round(float(cc),3),'size',round(float(k),3)); return O.clip(0,255).round().astype(np.uint8)
if __name__=='__main__':
    F={}; V=[]
    for (h,say),(f,c,at) in OWN.items():
        I=cv2.imread(f'q/orig/{f}.jpg'); I=I[c[1]:c[3],c[0]:c[2]] if c else I; k=900/I.shape[1]; I=cv2.resize(I,(900,round(I.shape[0]*k)),interpolation=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC); cv2.imwrite(f'r25/v/out/{h}~{say}-s.png',I); F[f'{h}|{say}']=[*at,round(I.shape[0]/900,4)]
        r=170; x,y=int(at[0]*900),int(at[1]*I.shape[0]); K=cv2.copyMakeBorder(I,r,r,r,r,cv2.BORDER_CONSTANT)[y:y+2*r,x:x+2*r]; K=cv2.resize(K,(256,256),interpolation=cv2.INTER_AREA); cv2.putText(K,f'{h[:18]} {say} {I.shape[0]}',(3,12),0,.38,(0,0,220),1,16); V.append(K)
    I=cv2.imread('q/orig/kiss-knot-bang-04.jpg')[921:1600,334:1064]; cv2.imwrite('r25/v/out/kiss-knot-bangle~Silver-n.png',cv2.resize(I,(900,837),interpolation=cv2.INTER_CUBIC)); F['kiss-knot-bangle|Silver']=[.5,.2,.93]
    for h,say in SAMEPHOTO:
        I=into(h,say); cv2.imwrite(f'r25/v/out/{h}~{say}-s.png',I); s=cv2.imread(f'r25/v/{h}-s-m.png',0); ys,xs=np.where(s>128); x,y,r=(xs.min()+xs.max())//2,(ys.min()+ys.max())//2,int(max(np.ptp(xs),np.ptp(ys))*.75); K=cv2.copyMakeBorder(I,r,r,r,r,cv2.BORDER_REPLICATE)[y:y+2*r,x:x+2*r]; K=cv2.resize(K,(256,256),interpolation=cv2.INTER_CUBIC); cv2.putText(K,f'{h[:18]} {say}',(3,12),0,.38,(0,0,220),1,16); V.append(K)
    json.dump(F,open('r25/real/focus.json','w')); V+=[np.full_like(V[0],255)]*(-len(V)%8); cv2.imwrite('q/reals.jpg',np.vstack([np.hstack(V[i:i+8]) for i in range(0,len(V),8)]),[1,90])
