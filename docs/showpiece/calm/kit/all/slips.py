"""What was left of the orange slip on three photographs, and the light on her cheek that the whitening burned out on two. Starts from the copies in hs2b/, may be run again. python3 slips.py"""
import cv2,numpy as np,os
def load(f):
    b='hs2b/'+f
    if not os.path.exists(b): cv2.imwrite(b,cv2.imread('hs2/'+f))
    return cv2.imread(b).astype(np.float32)
def poly(shape,P,soft=1.2):
    m=np.zeros(shape[:2],np.uint8); cv2.fillPoly(m,[np.round(np.array(P)*16).astype(np.int32)],255,cv2.LINE_AA,4); return cv2.GaussianBlur(m,(0,0),soft).astype(np.float32)/255
step=lambda x,a,b:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
def cloth(I,P,lo=.6,hi=.72,lift=1.06):
    """inside P whatever is as full of colour as the slip was, and no skin is, becomes white cloth with the same folds"""
    m=poly(I.shape,P); V=I.max(2); S=(V-I.min(2))/np.maximum(V,1); k=cv2.GaussianBlur(step(S,lo,hi),(0,0),.8)*m; g=np.minimum(V*lift,238)[...,None]*np.array([.975,.985,1.]); return I*(1-k[...,None])+g*k[...,None]
def shade(I,P,k=1.,soft=1.4,lift=1.06):
    """all of P without its colour: where the cloth lies in the dark and an edge of the old colour would stay"""
    m=poly(I.shape,P,soft)[...,None]*k; g=np.minimum(I.max(2)*lift,238)[...,None]*np.array([.975,.985,1.]); return I*(1-m)+g*m
def lit(I,P,lo=.6,hi=.72,dark=(95,135)):
    J=cloth(I,P,lo,hi); k=step(I.max(2),*dark)[...,None]; return I*(1-k)+J*k
def at(o,s,P): return [(o[0]+x/s,o[1]+y/s) for x,y in P]
def back(I,O,P,soft=1.5):
    m=poly(I.shape,P,soft)[...,None]; return I*(1-m)+O*m
save=lambda f,I:cv2.imwrite('hs2/'+f,np.clip(I,0,255).round().astype(np.uint8))
# torsade
f='torsade-pearl-cuff-3.png'; I=load(f); O=cv2.imread('../stones/all/torsade-pearl-cuff__3.jpg').astype(np.float32); A=lambda P:at((560,300),640/440,P)
I=cloth(I,A([(590,960),(645,930),(645,1025),(600,1025)])); I=shade(I,A([(135,962),(158,950),(172,958),(200,1022),(150,1022),(128,985)]),.8); I=back(I,O,A([(119,926),(138,908),(168,925),(150,945),(136,953),(121,946)])); save(f,I)
# rose verdant
f='rose-verdant-band-1.png'; I=load(f); B=lambda P:at((100,400),1000/796,P)
I=cloth(I,B([(740,360),(860,360),(935,400),(935,480),(860,470),(740,430)])); I=lit(I,B([(80,400),(130,400),(140,470),(115,600),(60,640),(60,500)]),.55,.68); I=shade(I,B([(42,612),(112,590),(106,618),(36,752),(38,680)])); I=shade(I,B([(312,692),(330,657),(400,642),(480,612),(535,594),(530,630),(440,695),(360,730),(305,726)]),.6,2); save(f,I)
# nazar
f='nazar-cable-bangle-2.png'; I=load(f); C=lambda P:at((300,500),1.2,P)
I=lit(I,C([(655,10),(725,0),(725,135),(655,135)]),.62,.72,(70,115)); I=shade(I,C([(343,428),(374,418),(374,492),(320,522),(288,605),(240,605),(264,547),(297,497),(314,486),(338,478),(341,452)]),1.,1.8,1.75); save(f,I)
# the light on her cheek: as it was photographed, in the tone the skin round it has now
for f,src,(x,y,w,h) in (('facet-dome-drops-3.png','facet-dome-drops__3.jpg',(606,0,129,145)),('heart-solitaire-huggies-2.png','heart-solitaire-huggies__2.jpg',(412,0,143,89))):
    I=load(f); O=cv2.imread('../stones/all/'+src).astype(np.float32); H=((I.min(2)>150)&(I.min(2)-O.min(2)>12)).astype(np.uint8); z=np.zeros_like(H); z[max(0,y-40):y+h+60,x-60:x+w+60]=1; H=cv2.morphologyEx(H*z,cv2.MORPH_CLOSE,np.ones((15,15),np.uint8)); n,l,st,c=cv2.connectedComponentsWithStats(H); j=1+np.argmax(st[1:,4]); M=cv2.dilate((l==j).astype(np.uint8),np.ones((25,25),np.uint8))
    ring=(cv2.dilate(M,np.ones((41,41),np.uint8))-M>0)&(O.max(2)>120)&(np.abs(I-O).max(2)<60); g=np.array([np.median(I[ring][:,c]/np.maximum(O[ring][:,c],1)) for c in range(3)]); print(f,st[j],g)
    m=cv2.GaussianBlur(cv2.dilate(M,np.ones((13,13),np.uint8)).astype(np.float32),(0,0),9)[...,None]; save(f,I*(1-m)+O*g*m)
