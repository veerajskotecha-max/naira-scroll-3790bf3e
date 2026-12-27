"""Earrings that were shown as one: the pair. Two of them stand as a pair on the shop's own size card (its lines are taken out of the ground), one has a photograph of the pair, and one was only ever photographed alone: there the same photograph stands twice.
PYTHONPATH=py python3 r24/pair.py photo   -> stones/all/<h>__20.jpg and a first outline;  then r22/whole2.py write '<h>|w';  python3 r24/pair.py twice"""
import cv2,numpy as np,json,sys,shutil,os
A='../all/w/'; G=lambda h,r:(A+f'{h}-{r}.png',A+f'{h}-{r}-a.png')
CARD={ # the photograph in the card, the lines in it (shares of the crop), points on the piece (in) and beside it (out)
 'verdant-cushion-studs':((.20,.18,.80,.60),[(.12,.02,.55,.291)],[[(.30,.50),(.245,.33),(.38,.33),(.245,.67),(.38,.67),(.70,.50),(.62,.36),(.78,.33),(.62,.68),(.78,.66),(.90,.585)],[1]*11]),
 'solitaire-drop-huggies':((.20,.18,.80,.77),[(.0,.66,.1785,.96),(.8145,.05,1.0,.985)],None)}
def keep(h,r):
    os.makedirs('q/pair/was',exist_ok=True)
    for f in G(h,r):
        t='q/pair/was/'+os.path.basename(f)
        if os.path.exists(f) and not os.path.exists(t): shutil.copy(f,t)
if sys.argv[1]=='photo':
    o=[]
    for h,(b,lines,_) in CARD.items():
        I=cv2.imread(f'q/pair/{h}.jpg'); H,W=I.shape[:2]; x0,y0,x1,y1=[int(v*n) for v,n in zip(b,(W,H,W,H))]; I=I[y0:y1,x0:x1]; h_,w_=I.shape[:2]
        m=np.zeros((h_,w_),np.uint8); L=I.astype(np.int32); dark=(L.max(2)<165)&(L.max(2)-L.min(2)<34)
        for a,b_,c,d in lines:
            z=np.zeros_like(m); z[int(b_*h_):int(d*h_),int(a*w_):int(c*w_)]=1
            m|=(z&cv2.dilate((dark&(z>0)).astype(np.uint8),np.ones((15,15),np.uint8)))
            lab=(z>0)&(np.abs(L-np.array([224,233,243])).max(2)<9)      # the pale label under the figure
            m|=cv2.dilate(cv2.morphologyEx(lab.astype(np.uint8),cv2.MORPH_OPEN,np.ones((7,7),np.uint8)),np.ones((11,11),np.uint8))&z
            if c==1.0: m|=(z*(np.arange(w_)>.862*w_)*(np.abs(np.arange(h_)[:,None]-.505*h_)<.06*h_)).astype(np.uint8)
        I=cv2.inpaint(I,m,7,cv2.INPAINT_TELEA); s=1000/max(I.shape[:2]); I=cv2.resize(I,None,fx=s,fy=s,interpolation=cv2.INTER_CUBIC); cv2.imwrite(f'../stones/all/{h}__20.jpg',I,[1,96]); print(h,I.shape); o.append(cv2.resize(I,(700,int(I.shape[0]*700/I.shape[1]))))
    cv2.imwrite('q/look2.jpg',np.vstack(o))

if sys.argv[1]=='first':      # a first outline, by points
    import importlib.util as il; S_=il.spec_from_file_location('sam','../models/sam.py'); M=il.module_from_spec(S_); S_.loader.exec_module(M)
    R=json.load(open('../all/roles.json')); T=json.load(open('r22/whole2.json'))
    P={'verdant-cushion-studs':[[[[.325,.51],[.21,.51],[.44,.51],[.325,.33],[.325,.70],[.18,.62],[.52,.51]],[1,1,1,1,1,0,0]],[[[.66,.51],[.56,.50],[.75,.50],[.66,.34],[.66,.70],[.53,.50],[.90,.75]],[1,1,1,1,1,0,0]],[[[.835,.585],[.87,.6]],[1,1]]],
       'solitaire-drop-huggies':[[[[.23,.30],[.36,.12],[.40,.35],[.28,.65],[.27,.80],[.38,.80],[.31,.30],[.10,.5]],[1,1,1,1,1,1,0,0]],[[[.62,.30],[.73,.12],[.79,.35],[.67,.65],[.66,.80],[.77,.80],[.70,.30],[.92,.5]],[1,1,1,1,1,1,0,0]]]}
    o=[]
    for h,pp in P.items():
        keep(h,'w'); I=cv2.imread(f'../stones/all/{h}__20.jpg'); em=M.embed(h+'-20',I); a=np.zeros(I.shape[:2],np.uint8)
        for p,l in pp: z,_=M.mask(em,p,l); a|=(z>0).astype(np.uint8)
        a=cv2.morphologyEx(a,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))*255; cv2.imwrite(G(h,'w')[1],a); cv2.imwrite(G(h,'w')[0],I); R[h]['w']=20; T[h+'|w']={'all':1}|({'blue':0} if 'verdant' in h else {})
        J=I.copy(); J[a==0]=J[a==0]//4; o.append(cv2.resize(J,(700,int(I.shape[0]*.7))))
    json.dump(R,open('../all/roles.json','w')); json.dump(T,open('r22/whole2.json','w'),indent=0); cv2.imwrite('q/look2.jpg',np.vstack(o))
if sys.argv[1]=='twice':      # one photograph, two of a pair: the second a little to the right and lower, in the same light
    h='clover-petal-huggies'; keep(h,'w'); I=cv2.imread('q/pair/was/'+h+'-w.png').astype(np.float32); a=cv2.imread('q/pair/was/'+h+'-w-a.png',0).astype(np.float32)/255
    H,W=a.shape; dx,dy=int(.50*W),int(.055*H); O=np.full((H+dy,W+dx,3),255,np.float32); al=np.zeros((H+dy,W+dx),np.float32); O[:H,:W]=I; al[:H,:W]=a
    B=np.full_like(O,255); b=np.zeros_like(al); B[dy:,dx:]=I; b[dy:,dx:]=a; f=(b>0).astype(np.float32)[...,None]
    # where only shadow lies on the other: both darken; where the second itself is: it covers
    o=O*B/255; k=b[...,None]; clean=np.where(k>0,B,0); o=o*(1-k)+clean*k; al=np.maximum(al,b); cv2.imwrite(G(h,'w')[0],o.clip(0,255).round().astype(np.uint8)); cv2.imwrite(G(h,'w')[1],(al*255).round().astype(np.uint8))
    h='riviere-huggies-silver'; keep(h,'w'); keep(h,'c'); R=json.load(open('../all/roles.json'))
    if R[h]['w']==2:
        for i in 0,1: shutil.copy('q/pair/was/'+os.path.basename(G(h,'c')[i]),G(h,'w')[i]); shutil.copy('q/pair/was/'+os.path.basename(G(h,'w')[i]),G(h,'c')[i])
        R[h].update(w=0,c=2); json.dump(R,open('../all/roles.json','w'))
