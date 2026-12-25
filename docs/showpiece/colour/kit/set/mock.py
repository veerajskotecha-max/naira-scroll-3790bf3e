"""A first look: one photo of her with the necklace, an earring hung in its lobe and an arm with a bracelet in front. python3 set/mock.py"""
import sys, json; sys.path.insert(0,'py'); sys.path.insert(0,'.')
import numpy as np, cv2
from PIL import Image
from people import grade, skin
TO=json.load(open('skin-to.json')) if __import__('os').path.exists('skin-to.json') else None
D={p['key']:p for p in json.load(open('app2/src/colour.json'))}
K=44; WCM,HCM=17.7,28.8; W,H=round(WCM*K),round(HCM*K)
ARM={'navy':dict(f='hi/full_navy-baguette-bracelet__her.jpg',cm=28.1,poly=[(1.02,.203),(.97,.207),(.93,.214),(.91,.224),(.88,.254),(.84,.29),(.79,.334),(.74,.374),(.70,.408),(.65,.449),(.61,.489),(.58,.523),(.553,.553),(.525,.562),(.508,.572),(.501,.588),(.506,.602),(.47,.642),(.42,.712),(.37,.766),(.30,.822),(.24,.867),(.19,.902),(.155,.937),(.125,.977),(.10,1.02),(.525,1.02),(.55,.97),(.575,.927),(.60,.887),(.625,.848),(.66,.803),(.70,.767),(.708,.745),(.713,.722),(.738,.697),(.737,.68),(.742,.645),(.757,.595),(.78,.562),(.81,.543),(.84,.532),(.88,.517),(.93,.50),(1.02,.462)])}
def arm(k):
    a=ARM[k]; I=np.asarray(Image.open(a['f']).convert('RGB')).astype(np.float32)/255; h,w=I.shape[:2]; z=4
    m=np.zeros((h,w),np.uint8); cv2.fillPoly(m,[np.array([(x*w*16,y*h*16) for x,y in a['poly']],np.int32)],255,cv2.LINE_AA,4)
    m=cv2.GaussianBlur(m,(0,0),1.6).astype(np.float32)/255; to=json.load(open('skin-to.json')) if TO else None
    if to is None:
        T=json.load(open('skin.json')); to=[float(np.median([t[c] for t in T.values()])) for c in range(3)]
    I=grade(I,skin(I,m),to); return np.dstack([I,m]),a['cm']
def warp(im,A,size): return cv2.warpAffine(im,A,size,flags=cv2.INTER_AREA if A[0,0]<1 else cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT)
def over(B,F,a): return B*(1-a[...,None])+F*a[...,None]
def scene(neck,lobe,cm,x0,ear=None,ear_cm=1.6,hook=(.5,.0),hand='navy',at=(9.3,26.6),turn=16,field='#1C2A4E',y0=0):
    b=np.array([int(field[i:i+2],16) for i in (1,3,5)],np.float32)/255; C=np.ones((H,W,3),np.float32)*b
    n=np.asarray(Image.open(f'app2/public/p/{neck}-on.webp').convert('RGBA')).astype(np.float32)/255; s=cm*K/n.shape[1]
    N=warp(n,np.float32([[s,0,-x0*K],[0,s,-y0*K]]),(W,H)); C=over(C,N[...,:3],N[...,3])
    if ear:
        g=np.asarray(Image.open(f'app2/public/p/{ear}-gem.webp').convert('RGBA')).astype(np.float32)/255; e=ear_cm*K/g.shape[0]; lx,ly=(lobe[0]*cm-x0)*K,(lobe[1]*cm*n.shape[0]/n.shape[1]-y0)*K
        G=warp(g,np.float32([[e,0,lx-hook[0]*g.shape[1]*e],[0,e,ly-hook[1]*g.shape[0]*e]]),(W,H)); sh=cv2.GaussianBlur(np.roll(G[...,3],(5,-4),(0,1)),(0,0),5)*.42*N[...,3]; C=C*(1-sh[...,None]); C=over(C,G[...,:3],G[...,3])
    A,acm=arm(hand); s=acm*K/A.shape[1]; cx,cy=.62*A.shape[1],.64*A.shape[0]; t=np.radians(turn); c,q=np.cos(t)*s,np.sin(t)*s
    M=np.float32([[c,-q,at[0]*K-c*cx+q*cy],[q,c,at[1]*K-q*cx-c*cy]]); F=warp(A,M,(W,H)); m=F[...,3]
    sh=np.maximum(cv2.GaussianBlur(np.roll(m,(16,4),(0,1)),(0,0),14)*.5,cv2.GaussianBlur(np.roll(m,(5,1),(0,1)),(0,0),4)*.45); C=C*(1-(sh*np.clip(N[...,3]+.0,0,1))[...,None]); C=over(C,F[...,:3],m)
    return C
if __name__=='__main__':
    outs=[scene('v-bar-teardrop-necklace',(.785,.052),24.7,3.0,'bold-dome-huggies',1.75,(.5,.02)),
          scene('serpentine-whisper-chain',(.742,.135),24.4,1.9,'bold-nocturne-drops',2.5,(.45,.02),at=(9.6,27.0)),
          scene('two-tone-heart-snake-chain',(.715,.05),25.5,3.2,'heart-solitaire-huggies',2.0,(.5,.02),at=(9.3,26.2)),
          scene('bow-pear-drop-necklace',(.275,.05),25.5,4.4,'emerald-deco-hoops',2.3,(.5,.02),at=(9.3,27.2))]
    o=np.concatenate([np.concatenate([x,np.ones((H,12,3),np.float32)],1) for x in outs],1); Image.fromarray((np.clip(o,0,1)*255).astype(np.uint8)).resize((round(o.shape[1]*.74),round(H*.74)),Image.LANCZOS).save('out/set1.jpg',quality=90); print(o.shape)
