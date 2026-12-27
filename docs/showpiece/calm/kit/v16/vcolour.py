"""every other colour of a piece on her: the same picture, only the jewel in the tones of the shop's own photo of that colour.
PYTHONPATH=py python3 r25/vcolour.py [handles] -> r25/v/out/<h>~<colour>-<k>.png and q/vcolour.jpg"""
import json,cv2,numpy as np,sys,os; sys.path[:0]=['r25']
from vcut import H,M,C,T,cut
from vmask import flat,info
os.makedirs('r25/v/out',exist_ok=True)
lab=lambda B: cv2.cvtColor(B.astype(np.float32)/255,cv2.COLOR_BGR2LAB)
METAL='petal-flower-studs marquise-drop-choker droplet-open-cuff kiss-knot-bangle north-star-bangle silk-mesh-cuff triple-coil-wrap-bangle chain-drop-dome-ring droplet-open-ring granule-dome-ring linked-trio-ring mesh-band-ring star-point-band tubogas-dome-ring watch-link-ring'.split()
THIN={'marquise-drop-choker','linked-trio-ring'}
def smooth(x,a,b): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
o_lim=[17,26]
def stones(L,base,worn=False):
    """how much a dot is stone and not metal or skin, by the colour the stone has now"""
    l,a,b=L[...,0],L[...,1],L[...,2]; c=np.hypot(a,b); hue=np.degrees(np.arctan2(b,a))%360
    red=((hue+180)%360)-180
    if base=='red': return smooth(-np.abs(red-8),-52,-34)*smooth(c,7,14)
    if base=='green': return smooth(-np.abs(hue-160),-62,-40)*smooth(c,3,9)
    if base=='blue': return np.maximum(smooth(-np.abs(hue-265),-95,-70)*smooth(c,1.5,5),smooth(-b,-6,0)*smooth(8-np.abs(a),0,4)) if worn else smooth(-np.abs(hue-265),-95,-70)*smooth(c,3,8)
    if base=='pink': return smooth(-np.abs(red-5),-56,-36)*smooth(c,3,8) if not worn else smooth(-(b-1.05*a),-9,-1)
    if base=='clear': return smooth(-(c-.0),-17,-9) if not worn else smooth(-(b),-o_lim[1],-o_lim[0])
def sample(ref,colour):
    I=cut(ref); B,al=flat(I); L=lab(B); ok=(al>.97) if al.min()<.5 else (L[...,0]<93)|(np.hypot(L[...,1],L[...,2])>7)
    ok=cv2.erode(ok.astype(np.uint8),np.ones((3,3)))>0; w=np.ones(ok.shape) if colour is None else stones(L,colour); q=L[ok&(w>.6)]; return q
def curve(tgt):
    """what a and b that colour has at each lightness"""
    o=np.argsort(tgt[:,0]); t=tgt[o]; k=np.linspace(0,len(t)-1,40).astype(int); n=max(8,len(t)//40); P=np.array([np.median(t[max(0,i-n):i+n],axis=0) for i in k]); P[:,0]=np.maximum.accumulate(P[:,0]+np.arange(40)*1e-3); return P
FAM={'Ruby':'red','Rouge':'red','Crystal':'clear','White':'clear','Emerald':'green','Amethyst':'violet','Blue':'blue','Royal Blue':'blue','Lavender':'violet','Pink':'pink','Fuchsia':'red','Violet':'violet','Sky Blue':'blue'}
def tones(q,fam):
    """only the stone's own colour of a target sample (its metal and the ground left out)"""
    a,b=q[:,1],q[:,2]; c=np.hypot(a,b); hue=np.degrees(np.arctan2(b,a))%360; red=(hue+180)%360-180
    ok={'red':(np.abs(red-5)<38)&(c>12),'green':(np.abs(hue-160)<45)&(c>8),'violet':(np.abs(hue-310)<45)&(c>5),'pink':(np.abs(red)<45)&(c>4),'blue':(np.abs(hue-265)<60)&(c>4),'clear':(c<11)&(q[:,0]<96)}[fam]; return q[ok]
def opt(h,say): return next(o for c in ({**C.get(h,{}),**M[h]})['choice'] for o in c['of'] if o['say']==say)
def base(h):
    q={**C.get(h,{}),**M[h]}; return {**C.get(h,{}).get('her',{}),**M[h].get('her',{})}.get('in')
SILVER=['silver-dome-ring']
def make(h,say,k,soft=1.0,**o):
    f=f'r25/v/{h}-{k}.png'; I=cv2.imread(f,-1); B,al=flat(I); m=cv2.imread(f'r25/v/{h}-{k}-m.png',0).astype(np.float32)/255; L=lab(I[...,:3]); was=base(h)
    if h in METAL:
        w=m
        if say=='Silver':
            if h in THIN: hue=np.degrees(np.arctan2(L[...,2],L[...,1])); w=m*np.maximum(smooth(hue,54,64),smooth(L[...,0],78,88))
            t=L.copy(); l=L[...,0]; # gold's light is yellow: silver of the same shape is lighter and has more contrast
            n=np.clip(l*1.06+5,0,100); n=50+(n-52)*1.12; warm=np.array([1.2,4.2]); t[...,0]=np.clip(n,3,99); t[...,1]=L[...,1]*.07+warm[0]*.6; t[...,2]=L[...,2]*.09+warm[1]*.4
        else:
            P=GOLD; t=L.copy(); l=np.clip(L[...,0]*.93+1,0,97); t[...,0]=l; t[...,1]=np.interp(l,P[:,0],P[:,1])*1.05; t[...,2]=np.interp(l,P[:,0],P[:,2])*1.22
    else:
        src=o.get('src') or FAM[was]; o_lim[:]=o.get('lim',[17,26]); w=m*(stones(L,src,True) if o.get('gate',True) else 1); w=w*(np.arange(w.shape[1])[None]/w.shape[1]>np.where(np.arange(w.shape[0])[:,None]/w.shape[0]<.68,o['left'],o['left']-.15)) if 'left' in o else w; w=cv2.GaussianBlur(w.astype(np.float32),(0,0),.6)
        x=opt(h,say); q=tones(sample(o.get('ref') or x['whole']['src'],None),o.get('fam') or FAM[say]); P=curve(q); on=(w>.5); s=L[on][:,0]; lo,hi=np.percentile(s,[2,98]); tl,th=np.percentile(q[:,0],[3,97]); dark=o.get('dark',.0); th=min(th,o.get('top',99)); u=(L[...,0]-lo)/max(hi-lo,1); g=o.get('gamma',1.0); n=tl+(th-tl)*np.sign(u)*np.abs(u)**g; n=np.clip(n+o.get('bright',0),2,98); n=n*(1-o.get('keep',.12))+np.clip(L[...,0]+(np.median(q[:,0])-np.median(s)),2,98)*o.get('keep',.12)
        n=np.clip(n+o.get('crisp',0)*(L[...,0]-cv2.GaussianBlur(L[...,0],(0,0),o.get('fine',4))),2,98); t=L.copy(); t[...,0]=n; c=o.get('chroma',1.0); t[...,1]=np.interp(n,P[:,0],P[:,1])*c; t[...,2]=np.interp(n,P[:,0],P[:,2])*c
    w=w[...,None]*soft; R=np.clip(cv2.cvtColor((L*(1-w)+t*w).astype(np.float32),cv2.COLOR_LAB2BGR)*255,0,255).round().astype(np.uint8)
    out=np.dstack([R,I[...,3]]) if I.shape[2]==4 else R; cv2.imwrite(f'r25/v/out/{h}~{say}-{k}.png',out); return I,out
def gold():
    q=[]
    for h in('kiss-knot-bangle','silk-mesh-cuff','triple-coil-wrap-bangle'):
        I=cv2.imread(f'r25/v/{h}-t.png',-1); m=cv2.imread(f'r25/v/{h}-t-m.png',0)>240; q.append(lab(I[...,:3])[m][::3])
    return curve(np.vstack(q))
GOLD=gold()
JOBS={'baguette-huggies':['Crystal','Emerald','Amethyst'],'fish-drop-earrings':['White'],'petal-flower-studs':['Silver'],'baguette-tennis-necklace':['Ruby','Emerald'],'marquise-drop-choker':['Silver'],'aquarelle-riviere-bracelet':['Lavender','White','Pink'],'baguette-tennis-bracelet':['Crystal','Emerald'],'bougainvillea-vine-bracelet':['Fuchsia','Violet'],'clover-garland-bracelet':['White'],'droplet-open-cuff':['Silver'],'kiss-knot-bangle':['Silver'],'north-star-bangle':['Gold'],'silk-mesh-cuff':['Silver'],'triple-coil-wrap-bangle':['Silver'],'baguette-eternity-band':['Ruby','Amethyst'],'chain-drop-dome-ring':['Silver'],'droplet-open-ring':['Gold'],'granule-dome-ring':['Silver'],'linked-trio-ring':['Silver'],'mesh-band-ring':['Silver'],'star-point-band':['Silver'],'tubogas-dome-ring':['Silver'],'watch-link-ring':['Silver']}
SET={('baguette-tennis-bracelet','Crystal'):dict(ref='p/crystal-piece.webp',gamma=.9,keep=.05,bright=4,crisp=1.1),('baguette-tennis-bracelet','Emerald'):dict(keep=.05,gamma=.8,chroma=1.12,bright=3,crisp=.7),
 ('baguette-huggies','Crystal'):dict(gamma=.9,keep=.05,bright=6,left=.5,crisp=.9),('baguette-huggies','Emerald'):dict(left=.5,chroma=1.15,gamma=1.1),('baguette-huggies','Amethyst'):dict(left=.5),
 ('baguette-tennis-necklace','Ruby'):dict(keep=0,lim=[26,38],chroma=1.45,gamma=1.5,bright=-13,crisp=.5),('baguette-tennis-necklace','Emerald'):dict(keep=0,lim=[26,38],chroma=1.25,gamma=1.5,bright=-10,crisp=.5),
 ('bougainvillea-vine-bracelet','Fuchsia'):dict(keep=0,lim=[24,34],chroma=1.25,gamma=1.3,bright=-6),('bougainvillea-vine-bracelet','Violet'):dict(lim=[24,34],chroma=1.15),
 ('baguette-eternity-band','Ruby'):dict(keep=0,gamma=1.2,chroma=1.2)}
JUST={('baguette-huggies','s','left')}
def view(h,k,I):
    B,_=flat(I); HH,W=B.shape[:2]; x,y=info(h,k); 
    if h.startswith('kiss') and k=='s': x,y=.55,.62
    if k=='t' and not T[h].get('arm'): r=int(max(HH,W)*.5) if T[h].get('lobe') else int(W*.5); x,y=(.5,.5) if T[h].get('lobe') else (.5,.33)
    else: r=int(max(HH,W)*.13)
    if k=='s' and h in('baguette-huggies','fish-drop-earrings','petal-flower-studs'): y+=.12
    if k=='s' and 'choker' in h: r=int(W*.25)
    cx,cy=int(x*W),int(y*HH); return cv2.resize(cv2.copyMakeBorder(B,r,r,r,r,cv2.BORDER_CONSTANT,value=(255,)*3)[cy:cy+2*r,cx:cx+2*r],(230,230),interpolation=cv2.INTER_AREA)
if __name__=='__main__':
    V=[]
    for h in sys.argv[1:] or JOBS:
        print(h,base(h))
        for say in JOBS[h]:
            for k in 'ts'+('n' if h.startswith('kiss') else ''):
                I,O=make(h,say,k,**{a:b for a,b in SET.get((h,say),{}).items() if (h,k,a) not in JUST}); K=np.hstack([view(h,k,I),view(h,k,O)]); cv2.putText(K,f'{h[:18]}-{k} {say}',(3,12),0,.4,(0,0,220),1,16); V.append(K)
    while len(V)%5: V.append(np.full_like(V[0],255))
    cv2.imwrite('q/vcolour.jpg',np.vstack([np.hstack(V[i:i+5]) for i in range(0,len(V),5)]),[1,90])
