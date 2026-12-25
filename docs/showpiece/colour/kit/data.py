import json, re
from pool import *
from shots import *
A={p['handle']:p for p in json.load(open('catalogue.json'))}; AR=json.load(open('ar.json'))
FAM=[('navy','navy-baguette-bracelet','Navy'),('rouge','rouge-baguette-bracelet','Rouge'),('pink','pink-baguette-bracelet','Pink'),('amethyst','amethyst-baguette-bracelet','Amethyst'),('noir','noir-baguette-bracelet','Noir'),('crystal','crystal-baguette-bracelet','Crystal'),('silver','crystal-baguette-bracelet-silver','Crystal, silver')]
TONE={'navy':('#24365F','#EEF1F7'),'rouge':('#9C1740','#FBEEF1'),'pink':('#A04A60','#FAEFF1'),'amethyst':('#583B8E','#F2EEF9'),'noir':('#1A1614','#F2F1F0'),'crystal':('#56656E','#F0F3F4'),'silver':('#5F646D','#F1F2F5')}
def details(p):
    h=p['handle']; drop={a for a,b in OWN.get(h,[]) if b is None}
    return ([RING[h]] if h in RING else [])+[own(h,re.sub(r'\bApproximately\b','About',d).replace('approximately','about')) for d in (p.get('details') or []) if d not in drop]
OWN={
 # every photo of these studs is silver, though the listing says gold: the trial leaves the metal unsaid
 'petite-bow-studs':[('a bow of gold coated ribbon, two loops','a bow of two loops'),('Plating: PVD 18K gold coating, anti-tarnish',None)],
 # the trial shows the gold one
 'kiss-knot-bangle':[('PVD 18K gold or PVD rhodium coating (choose above), anti-tarnish','PVD 18K gold coating, anti-tarnish')],
}
RING={'lilac-papillon-ring':'Size: US 6, in stock. US 5 and 7 are made to order in 45 days'}
def own(h,t):
    for a,b in OWN.get(h,[]):
        if b is not None: t=t.replace(a,b)
    return t
def base(h,place):
    p=A[h]|dict(blurb=own(h,A[h]['blurb'])); n=p['name']; w,_,r=n.partition(' ')
    return dict(handle=h,name=n,word=w,rest=r,price=p['price'],was=p.get('compareAtPrice'),variantId=p.get('variantId') or h,place=place,blurb=p['blurb'].split('. ')[0].rstrip('.')+'.',about=p['blurb'].split('. ',1)[1] if '. ' in p['blurb'] else '',details=details(p),care=p.get('care') or '',tip=p.get('stylingTip') or '',tone='#1A1614',wash='#F6F5F4')
import os
from PIL import Image
import numpy as np
def ph(n,x=.5,y=.5,z=1):
    d=dict(src=f'p/{n}.webp',ar=AR[n],fx=x,fy=y,z=z)
    b=n.replace('-wrist','').replace('-worn','')
    if (n.endswith('-wrist') or n.endswith('-worn')) and os.path.exists(f'cut/{b}-mask.png'): d['box']=box(b)
    if (n.endswith('-wrist') or n.endswith('-worn')) and os.path.exists(f'app/public/p/{b}-bw.webp'): d['bw']=f'p/{b}-bw.webp'
    return d
def sky(n):
    """The wall's colours along the top of the photo, smoothed, as a gradient from left to right with enough steps that none shows."""
    a=np.asarray(Image.open(f'app/public/p/{n}.webp').convert('RGB')).astype(float)
    h,w=a.shape[:2]; band=a[:max(4,int(h*.03))].mean(axis=0); s=w*.055; r=int(s*3); k=np.exp(-.5*(np.arange(-r,r+1)/s)**2); k/=k.sum()
    band=np.stack([np.convolve(np.pad(band[:,c],r,mode='reflect',reflect_type='odd'),k,mode='valid') for c in range(3)],1).clip(0,255)
    return 'linear-gradient(90deg,'+','.join('rgb(%s)'%' '.join('%.1f'%v for v in band[min(w-1,int(i/28*w))]) for i in range(29))+')'
import io,base64
def floor(n):
    """The photo's last rows as a strip one pixel high, to carry the block's faces on downwards: each face even, the corner between them kept sharp."""
    im=Image.open(f'app/public/p/{n}.webp').convert('RGB'); w,h=im.size; a=np.asarray(im.crop((0,int(h*.955),w,h)).resize((240,1),Image.BOX)).astype(float)[0]
    x=np.arange(240)
    for _ in range(4):
        d=((x[:,None]-x[None])/20.)**2+(np.abs(a[:,None]-a[None]).mean(2)/9.)**2
        k=np.exp(-.5*d); a=(k[:,:,None]*a[None]).sum(1)/k.sum(1)[:,None]
    b=io.BytesIO(); Image.fromarray(a.round().clip(0,255).astype('uint8')[None]).save(b,'PNG',optimize=True); return 'data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()
def tiny(n):
    im=Image.open(f'app/public/p/{n}.webp').convert('RGB'); w,h=im.size; s=im.resize((32,round(32*h/w)),Image.BOX); b=io.BytesIO(); s.save(b,'WEBP',quality=42,method=6); return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
def box(n):
    """The jewel's own box in the photo, from its cut-out."""
    f=f'cut/{n}-mask.png'
    a=np.asarray(Image.open(f))>110; h,w=a.shape; xs=np.where(a.any(0))[0]; ys=np.where(a.any(1))[0]; return [round(float(v),3) for v in (xs[0]/w,ys[0]/h,(xs[-1]+1)/w,(ys[-1]+1)/h)]
def focus(d,place,n):
    """What the frame centres on: the whole jewel, or for a necklace its lower part and the pendant."""
    b=d.pop('box',None)
    if not b: return d
    x0,y0,x1,y1=b
    if place=='neck':
        a=np.asarray(Image.open(f'cut/{n}-mask.png'))>110; h,w=a.shape; low=a[int((y1-(y1-y0)*.12)*h):int(y1*h)]; xs=np.where(low.any(0))[0]; fx=float((xs[0]+xs[-1])/2/w); y0=y1-(y1-y0)*.62
        d['z']=1.5
    else: fx=(x0+x1)/2
    d['fx']=round(fx,3); d['fy']=round((y0+y1)/2,3); d['bh']=round((y1-y0)*d['ar'],3); return d
P=[]
for k,h,c in FAM:
    d=base(h,'hand'); d.update(family='baguette',key=k,colour=c,link=f'p/{k}-link.webp',tone=TONE[k][0],wash=TONE[k][1],worn=focus(ph(f'{k}-wrist',.402,.742,1.55),'hand',k),her=dict(src=f'p/{k}-her.webp',bw=f'p/{k}-her-bw.webp',ar=1.242,fx=.62,fy=.643,z=1),links=47,still=ph(f'{k}-still')|STILL['baguette']|dict(sky=sky(f'{k}-still'),floor=floor(f'{k}-still'),tiny=tiny(f'{k}-still')),macro=ph(f'{k}-macro')|MACRO['baguette'],guide=f'p/{k}-guide.webp' if f'{k}-guide' in AR else None)
    d['word']='Crystal' if k=='silver' else c; d['rest']='Baguette Bracelet, silver' if k=='silver' else 'Baguette Bracelet'; d['name']=d['name'].replace(' — Silver',', silver')
    d['say']='About 47 stones, set like the rungs of a ladder.'; d['numbers']=[['47','stones, about'],['5 mm','wide'],['17.5 cm','long']]; P.append(d)
for place,g in (('ear',EAR),('neck',NECK+['toggle-link-chain']),('hand',HAND)):
    for h in g:
        if h in ('baguette-huggies','navy-baguette-bracelet','baguette-tennis-bracelet'): continue
        d=base(h,place); d['key']=h; d.update(zip(('tone','wash'),TONES.get(h,(d['tone'],d['wash'])))); d['numbers']=NUMBERS.get(h); d['word']=WORDS.get(h,d['word']); d['wordTone']=WALLWORD.get(h); d['worn']=focus(ph(f'{h}-worn',*WORN[h]),'neck' if h=='toggle-link-chain' else place,h)
        if f'{h}-still' in AR: d['still']=ph(f'{h}-still')|STILL.get(h,{})|dict(sky=sky(f'{h}-still'),floor=floor(f'{h}-still'),tiny=tiny(f'{h}-still'))|(dict(wall=f'p/{h}-wall.webp') if os.path.exists(f'app/public/p/{h}-wall.webp') else {})
        if f'{h}-macro' in AR: d['macro']=ph(f'{h}-macro')|MACRO.get(h,{})
        if f'{h}-guide' in AR: d['guide']=f'p/{h}-guide.webp'
        P.append(d)
from match import with_
for d in P:
    if d.get('still',{}).get('wall') or d.get('still',{}).get('horizon'): d['with']=with_(d['handle'],d['place'],P)
json.dump(P,open('app/src/pieces.json','w'),ensure_ascii=False,indent=0); print(len(P),'pieces'); print(P[0]['blurb'],'|',P[0]['about'][:80],'|',P[0]['details'][:2])
