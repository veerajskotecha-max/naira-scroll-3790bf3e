"""The light in each stone, off its own photo: python3 face.py [keys]
   app2/public/p/<key>-face.webp   the stone alone, in its own colours, inside its outline. The facets are the photo's own, only drawn sharp at the size of a phone.
                                  A polished face has two more pictures under it, in greys: how its light slopes across and how it slopes down. That is what bends her in the mirror.
   face.json                      where it lies in the photo (left, top, right, bottom), its darkest, middle and lightest facet, and how steep a polished face is at most"""
import sys, json, os; sys.path.insert(0,'py')
import numpy as np, cv2
from PIL import Image
from doors2 import DOOR
from jewel import even
from mauve import mauve
LONG=620
CALM={'molten-panel-bracelet':(5,320,None),'monochrome-enamel-hoops':(5,230,(-1.1,.8)),'pearl-legacy-necklace':(3,460,None),'two-tone-heart-snake-chain':(7,460,(-.42,.12))}   # how soft, how many dots long, how far its darkest and lightest are taken to be from its middle
# What a polished face mirrors black in its photo would lie across her like a garment: everything darker than this is taken out of the mirror and filled from the metal round it.
BLACK={'two-tone-heart-snake-chain':.7}
SLOPE={'molten-panel-bracelet':8,'monochrome-enamel-hoops':3,'pearl-legacy-necklace':9,'two-tone-heart-snake-chain':11}   # how soft its slope is read, in dots
MOST={'molten-panel-bracelet':.6,'pearl-legacy-necklace':.62,'two-tone-heart-snake-chain':.6}                               # and how much of it bends her: more, and one place of her is seen twice
def make(k):
    d=DOOR[k]; im=Image.open(d['photo']).convert('RGB'); W,H=im.size; rgb=mauve(even(np.asarray(im).astype(np.float32),k),k); P=np.array(d['clip'])
    (x0,y0),(x1,y1)=P.min(0),P.max(0); m=.05*max(x1-x0,(y1-y0)*H/W); x0,x1,y0,y1=x0-m,x1+m,y0-m*W/H,y1+m*W/H
    a,b,c,e=round(x0*W),round(y0*H),round(x1*W),round(y1*H); x0,y0,x1,y1=a/W,b/H,c/W,e/H; crop=np.clip(rgb[b:e,a:c],0,255).astype(np.uint8); z=(CALM[k][1] if k in CALM else LONG)/max(crop.shape[:2]); size=(round(crop.shape[1]*z),round(crop.shape[0]*z))
    big=cv2.resize(crop,size,interpolation=cv2.INTER_CUBIC if z>1 else cv2.INTER_AREA)
    if d['kind']=='cut':
        s=max(3,int(z*1.6)); big=cv2.bilateralFilter(big,0,16,s*.8); big=cv2.pyrMeanShiftFiltering(big,s+3,15,maxLevel=1); big=cv2.medianBlur(big,2*max(1,int(z*.55))+1)
    else: big=cv2.GaussianBlur(cv2.bilateralFilter(big,0,20,5),(0,0),1.5)
    A=np.zeros((size[1]*2,size[0]*2),np.uint8); q=np.array([[(x-x0)/(x1-x0)*size[0]*2,(y-y0)/(y1-y0)*size[1]*2] for x,y in d['clip']]); cv2.fillPoly(A,[(q*16).round().astype(np.int32)],255,cv2.LINE_AA,4); A=cv2.resize(cv2.GaussianBlur(A,(0,0),2.4),size,interpolation=cv2.INTER_AREA).astype(np.float32)/255
    A=np.clip((A-.35)/.5,0,1); on=A>.95
    if k in CALM:                                                                     # a long white face with hardly any slope of its own: only its broad light may bend her
        M=(cv2.erode(A,np.ones((5,5)))>.9).astype(np.float32); s=CALM[k][0]; m=cv2.GaussianBlur(M,(0,0),s); far=cv2.GaussianBlur(big.astype(np.float32)*M[...,None],(0,0),s)/np.maximum(m,1e-3)[...,None]; big=np.where((m>1e-3)[...,None],far,big)
    if k in BLACK:
        G=big.astype(np.float32)/255; keep=((G@np.array([.299,.587,.114],np.float32)>BLACK[k])&(A>.9)).astype(np.float32); keep=cv2.erode(keep,np.ones((5,5))); full=np.zeros_like(G); have=np.zeros(keep.shape,np.float32)
        for s in (6,12,24,48,96):                                                   # near metal first, then further off
            m=cv2.GaussianBlur(keep,(0,0),s); w=np.clip(m/.12,0,1)*(1-have); full+=w[...,None]*cv2.GaussianBlur(G*keep[...,None],(0,0),s)/np.maximum(m,1e-4)[...,None]; have+=w
        full/=np.maximum(have,1e-3)[...,None]; soft=cv2.GaussianBlur(keep,(0,0),4)[...,None]; big=(np.clip(cv2.GaussianBlur(G*soft+full*(1-soft),(0,0),CALM[k][0]),0,1)*255)
    c=big.astype(np.float32)/255; g=c@np.array([.299,.587,.114],np.float32)
    # how dark its darkest facets are, the middle ones, and the lightest: the page reads the light of a facet between them
    tone=[float(v) for v in np.quantile(g[on],(.02,.5,.98))]
    if k in CALM and CALM[k][2]: tone=[tone[1]+CALM[k][2][0],tone[1],tone[1]+CALM[k][2][1]]
    tone=[round(v,3) for v in tone]
    f=f'app2/public/p/{k}-face.webp'; pic=np.dstack([c,A]); bend=None
    if d['kind']=='skin':
        # past the outline the face goes on as it was, so the mirror does not tear at its edge
        lo,mid,hi=tone; light=np.where(g<mid,.5*(g-lo)/(mid-lo),.5+.5*(g-mid)/(hi-mid)).clip(0,1).astype(np.float32); M=(A>.95).astype(np.float32); s=CALM[k][0]; whole=light*M; have=M.copy()
        for r in (3,6,12,24,48,96): m=cv2.GaussianBlur(M,(0,0),r); w=np.clip(m/.1,0,1)*(1-have); whole+=w*cv2.GaussianBlur(light*M,(0,0),r)/np.maximum(m,1e-4); have+=w
        whole=cv2.GaussianBlur(whole/np.maximum(have,1e-3),(0,0),SLOPE[k]); S=[8*np.gradient(whole,axis=1),8*np.gradient(whole,axis=0)]; bend=float(np.quantile(np.abs(np.stack(S))[:,M>0],.997))
        pic=np.vstack([pic]+[np.dstack([np.repeat((v/bend).clip(-1,1)[...,None]*.5+.5,3,2),np.ones_like(A)]) for v in S]); bend=round(bend*MOST.get(k,1),4)
    Image.fromarray((pic*255).round().astype(np.uint8),'RGBA').save(f,'WEBP',quality=88 if bend else 80,alpha_quality=80,method=6)
    return k,[round(v,5) for v in (x0,y0,x1,y1)],tone,bend,round(z,1),os.path.getsize(f)//1024
if __name__=='__main__':
    F=json.load(open('face.json')) if os.path.exists('face.json') else {}
    for k in sys.argv[1:] or [k for k in DOOR if 'kind' in DOOR[k]]: r=make(k); F[k]=dict(box=r[1],tone=r[2],**({'skin':r[3]} if r[3] else {})); print(*r,'KB')
    json.dump(F,open('face.json','w'))
