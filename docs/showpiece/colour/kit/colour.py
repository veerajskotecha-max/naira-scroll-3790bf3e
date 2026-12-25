"""The pieces in the new page's own shape: python3 colour.py  ->  app2/src/colour.json"""
import sys, json, re, os; sys.path.insert(0,'py')
import numpy as np
from math import sin, cos, radians
from PIL import Image
from fields import FIELD, LIGHT
from doors2 import DOOR
P=json.load(open('app2/src/pieces.json')); PEOPLE=json.load(open('people.json')); WHOLE=json.load(open('whole.json')); JEWEL=json.load(open('jewel.json'))
KEY={p['handle']:p['key'] for p in P}
SET={a:json.load(open(f'set/{b}.json')) for a,b in (('lobe','ears'),('bust','necks'),('arm','arms'))}   # her in all three at once
SHOWN=lambda h: any(KEY.get(h) in v for v in SET.values())                                              # those can be; they are offered first
BAG=('navy','rouge','pink','amethyst','noir','crystal','silver')
WORD={'navy':'Navy','rouge':'Rouge','pink':'Pink','amethyst':'Amethyst','noir':'Noir','crystal':'Crystal','silver':'Silver','emerald-carre-bracelet':'Carré','kiss-knot-bangle':'Ki\u200css','lilac-papillon-ring':'Papillon','bold-dome-huggies':'Dome','emerald-deco-hoops':'Deco','petite-bow-studs':'Bow',
 'bold-nocturne-drops':'Noc|turne','monochrome-enamel-hoops':'Mono','prism-pear-drop-hoops':'Pri\u200csm','heart-solitaire-huggies':'Heart','two-tone-heart-snake-chain':'Two|Tone','molten-panel-bracelet':'Molten','pearl-legacy-necklace':'Pearl'}
from rest import REST
# what it is made of, and who or what it fits, both in the shop's own words
MADE={k:'Cubic zirconia, gold coated' for k in BAG}|{'silver':'Cubic zirconia, rhodium coated','emerald-carre-bracelet':'Green cubic zirconia, 18K gold coated','kiss-knot-bangle':'18K gold coated steel','lilac-papillon-ring':'Lilac pavé, 18K gold coated','bold-dome-huggies':'18K gold coated','emerald-deco-hoops':'Green cubic zirconia, rhodium coated',
 'petite-bow-studs':'Clear cubic zirconia','bold-nocturne-drops':'Cubic zirconia, 18K gold coated steel','monochrome-enamel-hoops':'Black and white enamel, gold coated','prism-pear-drop-hoops':'Cubic zirconia, 18K gold coated','heart-solitaire-huggies':'Cubic zirconia, gold coated steel','two-tone-heart-snake-chain':'Rhodium and gold coated',
 'molten-panel-bracelet':'18K gold coated','pearl-legacy-necklace':'Shell pearls, 18K gold coated'}
FITS={k:'Fits 15–16 cm wrists' for k in BAG}|{'emerald-carre-bracelet':'Fits 14.5–15.5 cm wrists','kiss-knot-bangle':'Flexible, waterproof','lilac-papillon-ring':'US 6, in stock','bold-dome-huggies':'16 mm across','emerald-deco-hoops':'22 mm across','petite-bow-studs':'14 mm wide','bold-nocturne-drops':'23 mm long, waterproof',
 'monochrome-enamel-hoops':'20 mm tall','prism-pear-drop-hoops':'21 mm long','heart-solitaire-huggies':'15 mm hoop','two-tone-heart-snake-chain':'42 cm, eleven hearts','molten-panel-bracelet':'10 mm wide, rigid','pearl-legacy-necklace':'42 cm long'}
# a measure everyone has in the house: a 500 rupee note is 15 cm long
NOTE='Wrap a ₹500 note round your wrist. It is 15 cm long: '
MEASURE={k:NOTE+'if its ends meet, or leave a gap of up to 1 cm, this fits.' for k in BAG}|{'emerald-carre-bracelet':NOTE+'if its ends meet, or miss each other by up to half a centimetre, this fits.'}
SILVERY={'silver','petite-bow-studs','emerald-deco-hoops'}
bag=dict(figure='17.5 CM',of='long',cm=5.6,say='Closed, it is about 5.6 cm across. Made for wrists of 15 to 16 cm.')
REAL={k:bag for k in BAG}|{'emerald-carre-bracelet':dict(figure='17 CM',of='long',cm=5.4,say='Closed, it is about 5.4 cm across. Made for wrists of 14.5 to 15.5 cm.'),'kiss-knot-bangle':dict(figure='5 MM',of='thick',cm=5.9,say='A flexible coil, so it slips over the hand.'),
 'lilac-papillon-ring':dict(figure='24 MM',of='wing to wing',cm=2.9,say='The lilac butterfly is about 18 mm, the outline behind it about 24 mm.'),'bold-dome-huggies':dict(figure='16 MM',of='across',cm=2.8,say='A full rounded dome that sits close to the lobe.'),
 'emerald-deco-hoops':dict(figure='22 MM',of='across',cm=2.8,say='Stones all the way round the front, on a post.'),'petite-bow-studs':dict(figure='14 MM',of='wide',cm=3.1,say='Two loops and a centre knot, on a post.'),'bold-nocturne-drops':dict(figure='23 MM',of='long',cm=3.0,say='About 11.8 g for the pair.'),
 'monochrome-enamel-hoops':dict(figure='20 MM',of='tall',cm=3.2,say='And about 7 mm wide, on a post.'),'prism-pear-drop-hoops':dict(figure='21 MM',of='long',cm=1.12,say='It falls just below the lobe.'),'heart-solitaire-huggies':dict(figure='15 MM',of='the hoop',cm=1.85,say='The heart below it is about 6.5 mm.'),
 'two-tone-heart-snake-chain':dict(figure='42 CM',of='long',cm=9.0,say='Eleven hearts, each about 8.5 mm. This is about its real size, so it does not fit your phone.',over=True),'molten-panel-bracelet':dict(figure='10 MM',of='wide',cm=3.4,say='A rigid band that holds its round shape.'),
 'pearl-legacy-necklace':dict(figure='42 CM',of='long',cm=7.9,say='Pearls of about 9 to 11 mm. This is about its real size, so it does not fit your phone.',over=True)}
def seen(k,r):
    """the highest and lowest point of the jewel on the screen, as shares of the photo's height, measured along the turned photo"""
    a=np.asarray(Image.open(f'app2/public/p/{k}-jewel.webp').getchannel('A').resize((400,round(400*JEWEL[k]['ar']))))>140; h,w=a.shape; ar=h/w; y,x=np.nonzero(a); u,v=(x+.5)/w,(y+.5)/h
    t=radians(r.get('tilt',0)); W=r['w']; ay=.4
    for _ in range(6):
        dx,dy=(u-r['fx'])*W,(v-ay)*W*ar; X=r['x']+cos(t)*dx-sin(t)*dy; Y=sin(t)*dx+cos(t)*dy; on=(X>0)&(X<1); ay+=float(np.quantile(Y[on],.0015))/(W*ar*cos(t))
    return round(ay,4),round(ay+float(np.quantile(Y[on],.9985))/(W*ar),4)
def coat(p):
    d=' '.join(p.get('details') or [])+' '+(p.get('care') or ''); wet='Waterproof' in d
    if p['key']=='petite-bow-studs': return 'Keep them dry and away from perfume.'
    m='18K gold, PVD coated.' if 'PVD 18K gold' in d else 'Rhodium coated.' if re.search('rhodium',d,re.I) and not re.search('gold',d,re.I) else 'Rhodium and gold coated.' if re.search('rhodium',d,re.I) else 'Gold coated.'
    return m+(' Waterproof, so daily wear is fine.' if wet else ' Keep it dry and away from perfume.')
FACE=json.load(open('face.json'))
def door(k):
    """the outline she is seen through; for a stone or a polished face also the light in it (face.py) and where that lies on the photo"""
    d=DOOR[k]; o={a:(d[a] if a=='roll' else [list(z) for z in d[a]]) for a in ('clip','clear','roll') if d.get(a)}
    if 'kind' in d: o|=dict(face=f'p/{k}-face.webp',**FACE[k])
    return o
GROUND=json.load(open('ground.json')) if os.path.exists('ground.json') else {}
NEAR=json.load(open('near2.json')) if os.path.exists('near2.json') else {}                          # shade.py makes it out of near.json
def mini(k):
    """the jewel a few dots wide, small enough to travel inside the page"""
    import io,base64
    import cv2
    a=np.asarray(Image.open(f'app2/public/p/{k}-jewel.webp').convert('RGBA')).astype(np.float32)/255; w=24; size=(w,max(8,round(w*a.shape[0]/a.shape[1])))
    A=cv2.resize(a[...,3],size,interpolation=cv2.INTER_AREA); c=cv2.resize(a[...,:3]*a[...,3:],size,interpolation=cv2.INTER_AREA)
    # the colour carried on under the see-through dots, so no wrong one shines through at the edge
    d,m=c.copy(),A.copy()
    for r in (1.2,3,9): g=cv2.GaussianBlur(m,(0,0),r); e=cv2.GaussianBlur(d,(0,0),r); t=np.clip(m*4,0,1); n=e/np.maximum(g,1e-4)[...,None]; d=d*t[...,None]+n*(1-t)[...,None]*np.maximum(g,.001)[...,None]; m=np.maximum(m*t,g*(1-t))
    C=np.where(A[...,None]>.02,c/np.maximum(A,.02)[...,None],d/np.maximum(m,1e-4)[...,None])
    hexa=lambda x:np.array([int(x[i:i+2],16) for i in (1,3,5)],np.float32)/255; L=np.clip(C,0,1)@np.array([.2126,.7152,.0722],np.float32); lo,hi=np.quantile(L[A>.5],(.04,.96)); t=np.clip((L-lo)/(hi-lo+1e-4),0,1)[...,None]
    dark,metal=hexa(FIELD[k])*.62 if k not in LIGHT else hexa('#4A3B22'),hexa('#C9CCD2' if k in SILVERY else '#D8AA5C'); C=dark*(1-t)+metal*t
    im=Image.fromarray((np.dstack([np.clip(C,0,1),A])*255).round().astype(np.uint8),'RGBA'); o=io.BytesIO(); im.save(o,'WEBP',lossless=True,quality=100,method=6); return 'data:image/webp;base64,'+base64.b64encode(o.getvalue()).decode()
def hermini(k,of='duo'):
    """her a few dots wide, in the page's colour, for the moment before her photo has come"""
    import io,base64
    import cv2
    a=np.asarray(Image.open(f'app2/public/p/{k}-{of}.webp').convert('RGBA')).astype(np.float32)/255; w=20; size=(w,round(w*a.shape[0]/a.shape[1])); A=cv2.resize(a[...,3],size,interpolation=cv2.INTER_AREA); c=cv2.resize(a[...,:3]*a[...,3:],size,interpolation=cv2.INTER_AREA); b=np.array([int(FIELD[k][i:i+2],16) for i in (1,3,5)],np.float32)/255
    im=Image.fromarray(((c+b*(1-A[...,None]))*255).round().clip(0,255).astype(np.uint8)); o=io.BytesIO(); im.save(o,'WEBP',quality=70,method=6); return 'data:image/webp;base64,'+base64.b64encode(o.getvalue()).decode()
def middle(k,her):
    """where a necklace's own colours come in from: its pendant, not the bare throat in the middle of it"""
    b=her.get('bust'); x0,y0,x1,y1=her['gem']['box']
    if not b: return [round((x0+x1)/2,4),round(y1-.035,4)]
    x,y=max(b['line'],key=lambda q:q[1]); return [round(x/b['w'],4),round((y-.6)/(b['w']*her['ar']),4)]
BAG_TABLE=[(2.9,4.15),(7.2,4.0),(8.2,4.65),(8.2,8.2),(7.3,8.85),(3.0,9.05),(2.0,8.5),(1.9,4.75)]
def cut4(q,c=.2):
    """a table with its four corners cut off"""
    r=[]
    for i,p in enumerate(q):
        a,b=q[i-1],q[(i+1)%4]; r+=[tuple(p[j]+(a[j]-p[j])*c for j in (0,1)),tuple(p[j]+(b[j]-p[j])*c for j in (0,1))]
    return r
TABLE={k:BAG_TABLE for k in BAG}|{'emerald-carre-bracelet':cut4([(5.05,1.75),(8.55,5.35),(5.35,8.35),(1.95,5.1)],.17),'emerald-deco-hoops':cut4([(3.0,3.05),(8.75,3.2),(7.2,8.15),(1.95,6.75)],.15),
 'petite-bow-studs':[(4.3,2.2),(7.0,2.0),(8.4,3.7),(8.4,6.6),(7.2,8.3),(4.7,7.9),(2.6,6.3),(2.5,4.2)],'prism-pear-drop-hoops':[(5.2,2.5),(6.8,2.5),(8.1,4.6),(8.3,6.6),(7.1,8.2),(4.7,8.4),(2.7,7.1),(2.6,4.9)],
 'lilac-papillon-ring':[(8.55,2.0),(8.75,6.9),(8.0,8.0),(4.6,8.72),(1.9,8.9),(2.2,7.6),(4.2,5.2),(6.6,3.0)]}
PRICE={p['handle']:p['price'] for p in P}
def lead(p,l):
    """pieces that cost much more than this one come after the others, each group in the shop's own order"""
    return [h for h in l if PRICE.get(h,0)<=p['price']*1.35]+[h for h in l if PRICE.get(h,0)>p['price']*1.35]
out=[]
for p in P:
    k=p['key']
    if k not in FIELD: continue
    q=PEOPLE[k]; g=q['gem']['box']; w=p['worn']
    d=dict(handle=p['handle'],key=k,name=p['name'],price=p['price'],variantId=p['variantId'],place=p['place'],field=FIELD[k],her=dict(on=q['src'],tone=f'p/{k}-tone.webp',gem=dict(src=q['gem']['src'],box=g),ar=q['ar'],fx=round((g[0]+g[2])/2,4),fy=round((g[1]+g[3])/2,4),z=w['z'],bh=round((g[3]-g[1])*q['ar'],3)),whole=dict(src=WHOLE[k]['src'],ar=WHOLE[k]['ar'],**({'run':WHOLE[k]['run']} if WHOLE[k].get('run') else {})))
    if p.get('was') and p['was']>p['price']: d['was']=p['was']
    if k in LIGHT: d['light']=True
    d['her']|={a:{x:y for x,y in v[k].items() if x not in ('drop','kb','turn')} for a,v in SET.items() if k in v}
    if p['place']=='neck': d['her']['at']=middle(k,d['her'])
    if p['handle'].endswith('-ring'): d['size']='US 6, Indian 12'                      # the shop's own words: seoContent.ts, and US 6 is what is in stock
    if k in WORD:
        r=dict(REST[k]); top,foot=seen(k,r); d|=dict(word=WORD[k],jewel=dict(src=JEWEL[k]['src'],mini=mini(k),ar=JEWEL[k]['ar'],**r,top=top,foot=foot,**(dict(near=NEAR[k],shade=f'p/{k}-shade.webp') if k in NEAR else {}),door=door(k),**(dict(ground=GROUND[k]) if k in GROUND else {})))
        d['her']['duo']=q['duo']; 
        if k in TABLE:
            o=d['jewel']['door']; x0,y0,x1,y1=o['box']; o['table']=[[round(x0+u/10*(x1-x0),5),round(y0+v/10*(y1-y0),5)] for u,v in TABLE[k]]
        d['her']['mini']=hermini(k,'on' if k in TABLE else 'duo'); d|=dict(made=MADE[k],fits=FITS[k],peek=f'p/{k}-peek.webp',**({'measure':MEASURE[k]} if k in MEASURE else {}))
        d|={a:p[a] for a in ('blurb','about','details','care','guide') if p.get(a)}; d|=dict(real=REAL[k],coat=coat(p)); d['with']={a:sorted(lead(p,[h for h in b if h!='toggle-link-chain']),key=lambda h: not SHOWN(h)) for a,b in p['with'].items()}
        ps=([('her','worn'),('still','still'),('macro','close'),('wrist','worn')] if k in BAG else [('still','still'),('worn','worn'),('macro','close')]); said=dict(her=', worn',wrist=', worn',worn=', worn',still='',macro=', close up')
        d['photos']=[dict(src=f'p/{k}-{f}.webp',ar=round((lambda s:s[1]/s[0])(Image.open(f'app2/public/p/{k}-{f}.webp').size),4),say=p['name']+said[f],of=o) for f,o in ps]
        if p.get('family'): d|=dict(family=p['family'],colour=p['colour'],link=p['link'],links=p['links'],floor=f'p/{k}-floor.webp',slim='emerald-carre-bracelet',wide='kiss-knot-bangle')
        if k=='emerald-carre-bracelet': d['wide']='navy-baguette-bracelet'
    out.append(d)
json.dump(out,open('app2/src/colour.json','w'),ensure_ascii=False,separators=(',',':')); print(len(out),'pieces,',sum('word' in d for d in out),'with a page,',os.path.getsize('app2/src/colour.json')//1024,'KB'); print({d['key']:(d['jewel']['top'],d['jewel']['foot']) for d in out if 'jewel' in d})
