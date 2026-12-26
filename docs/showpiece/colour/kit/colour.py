"""The pieces in the new page's own shape: python3 colour.py  ->  app2/src/colour.json"""
import sys, json, re, os; sys.path.insert(0,'py')
import numpy as np
from math import sin, cos, radians
from PIL import Image
from fields import FIELD, LIGHT
from doors2 import DOOR
from gaps import GAPS
P=json.load(open('app2/src/pieces.json')); PEOPLE=json.load(open('people.json')); WHOLE=json.load(open('whole.json')); JEWEL=json.load(open('jewel.json')); STAND=json.load(open('stand.json')); CLOSE=json.load(open('close.json')); HER2=json.load(open('her2.json'))
KEY={p['handle']:p['key'] for p in P}
SET={a:json.load(open(f'set/{b}.json')) for a,b in (('lobe','ears'),('bust','necks'),('arm','arms'))}   # her in all three at once
SHOWN=lambda h: any(KEY.get(h) in v for v in SET.values())                                              # those can be; they are offered first
def lamp(k):
    n='navy' if k in BAG and k!='silver' else k
    return dict(map=f'p/{n}-lamp.webp',**(dict(pale=True) if k=='two-tone-heart-snake-chain' else {}),**(dict(round=2) if k in ('bold-dome-huggies','kiss-knot-bangle','molten-panel-bracelet') else dict(round=1) if k in ('monochrome-enamel-hoops','pearl-legacy-necklace') else {}),**(dict(clear=True) if k in ('crystal','silver') else {}),glints=json.load(open('S/trial/lamp/out/'+n+'-glints.json')))
BAG=('navy','rouge','pink','amethyst','noir','crystal','silver')
WORD={'navy':'Navy','rouge':'Rouge','pink':'Pink','amethyst':'Amethyst','noir':'Noir','crystal':'Crystal','silver':'Silver','emerald-carre-bracelet':'Carré','kiss-knot-bangle':'Ki\u200css','lilac-papillon-ring':'Papillon','bold-dome-huggies':'Dome','emerald-deco-hoops':'Deco','petite-bow-studs':'Bow',
 'bold-nocturne-drops':'Nocturne','monochrome-enamel-hoops':'Mono','prism-pear-drop-hoops':'Pri\u200csm','heart-solitaire-huggies':'Heart','two-tone-heart-snake-chain':'Two|Tone','molten-panel-bracelet':'Molten','pearl-legacy-necklace':'Pearl'}
# the word each of the others goes by, on the poster of all three
CALLED={'emerald-halo-c-hoops':'Halo','pearl-double-halo-studs':'Double','serpentine-whisper-chain':'Whisper','clover-garland-necklace':'Clover','baguette-tennis-necklace':'Tennis','v-bar-teardrop-necklace':'Teardrop','duo-link-necklace':'Duo','prism-pear-drop-necklace':'Pri\u200csm','pearl-crescent-pendant':'Crescent','bow-pear-drop-necklace':'Drop','prism-riviere-bracelet':'Rivière','triple-coil-wrap-bangle':'Coil','chevron-whisper-ring':'Chevron','pearl-ribbon-ring':'Ribbon'}
from rest import REST
# what it is made of, and who or what it fits, both in the shop's own words
MADE={k:'Cubic zirconia, gold coated' for k in BAG}|{'silver':'Cubic zirconia, rhodium coated','emerald-carre-bracelet':'Green cubic zirconia, 18K gold coated','kiss-knot-bangle':'18K gold coated steel','lilac-papillon-ring':'Lilac pavé, 18K gold coated','bold-dome-huggies':'18K gold coated','emerald-deco-hoops':'Green cubic zirconia, rhodium coated',
 'petite-bow-studs':'Clear cubic zirconia','bold-nocturne-drops':'Cubic zirconia, 18K gold coated steel','monochrome-enamel-hoops':'Black and white enamel, gold coated','prism-pear-drop-hoops':'Cubic zirconia, 18K gold coated','heart-solitaire-huggies':'Cubic zirconia, gold coated steel','two-tone-heart-snake-chain':'Rhodium and gold coated',
 'molten-panel-bracelet':'18K gold coated','pearl-legacy-necklace':'Shell pearls, 18K gold coated'}
FITS={k:'Fits 15–16 cm wrists' for k in BAG}|{'emerald-carre-bracelet':'Fits 14.5–15.5 cm wrists','kiss-knot-bangle':'Flexible, waterproof','lilac-papillon-ring':'US 6, in stock','bold-dome-huggies':'16 mm across','emerald-deco-hoops':'22 mm across','petite-bow-studs':'14 mm wide','bold-nocturne-drops':'23 mm long, waterproof',
 'monochrome-enamel-hoops':'20 mm tall','prism-pear-drop-hoops':'21 mm long','heart-solitaire-huggies':'15 mm hoop','two-tone-heart-snake-chain':'42 cm, eleven hearts','molten-panel-bracelet':'10 mm wide, rigid','pearl-legacy-necklace':'42 cm long'}
SIZE={k:'Fits 15–16 cm wrists' for k in BAG}|{'emerald-carre-bracelet':'Fits 14.5–15.5 cm wrists','prism-riviere-bracelet':'15–19 cm, adjustable','triple-coil-wrap-bangle':'6 cm wide inside','kiss-knot-bangle':'Flexible, slips over the hand','molten-panel-bracelet':'Rigid, 10 mm wide'}
# how large the others are, from the shop's own details; where it says "to confirm" there, another measure of it is given
MEASURE={'emerald-halo-c-hoops':'22 mm tall','pearl-double-halo-studs':'17.5 mm across','serpentine-whisper-chain':'40–45 cm long','clover-garland-necklace':'8.5 mm clovers','baguette-tennis-necklace':'36 cm long, choker','v-bar-teardrop-necklace':'14 mm drop','duo-link-necklace':'41–46 cm long','prism-pear-drop-necklace':'12 mm pendant','pearl-crescent-pendant':'10 mm pearl','bow-pear-drop-necklace':'15 mm pendant'}
# a measure everyone has in the house: a 500 rupee note is 15 cm long
CHECK={k:dict(size='15 to 16 cm',less='They overlap',just='They meet, or miss by up to 1 cm',more='They miss by more') for k in BAG}|{'emerald-carre-bracelet':dict(size='14.5 to 15.5 cm',less='They overlap by more than half a cm',just='They meet, give or take half a cm',more='They miss by more')}
SILVERY={'silver','petite-bow-studs','emerald-deco-hoops'}
bag=dict(figure='17.5 CM',of='long',cm=5.6,say='Closed, it is about 5.6 cm across. Made for wrists of 15 to 16 cm.')
REAL={k:bag for k in BAG}|{'emerald-carre-bracelet':dict(figure='17 CM',of='long',cm=5.4,say='Closed, it is about 5.4 cm across. Made for wrists of 14.5 to 15.5 cm.'),'kiss-knot-bangle':dict(figure='5 MM',of='thick',cm=5.9,say='A flexible coil, so it slips over the hand.'),
 'lilac-papillon-ring':dict(figure='24 MM',of='across',cm=2.9,say='The lilac butterfly is about 18 mm, the outline behind it about 24 mm.'),'bold-dome-huggies':dict(figure='16 MM',of='across',cm=2.8,say='A full rounded dome that sits close to the lobe.'),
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
# what the film says, in two beats: while the camera goes in, and once she is there. Every one is in the shop's own text of the piece: "clicks shut", "set with light", "three colours", "side by side", "a polished link and a larger one below it",
# "a heart below a plain hoop", "green and clear", "natural variation in shape, size and lustre", eleven hearts, "full of light", "twice over", "linked edge to edge", "two ends, one kiss"
SAYS={'bold-dome-huggies':('One','Click'),'petite-bow-studs':('Set|with','Light'),'prism-pear-drop-hoops':('Three','Colours'),'monochrome-enamel-hoops':('Side|by','Side'),'bold-nocturne-drops':('Two','Links'),'heart-solitaire-huggies':('One','Heart'),'emerald-deco-hoops':('Green|and','Clear'),
 'pearl-legacy-necklace':('No|two','Alike'),'two-tone-heart-snake-chain':('One|heart','Of eleven'),'molten-panel-bracelet':('Full|of','Light'),'lilac-papillon-ring':('Twice','Over'),'emerald-carre-bracelet':('Edge|to','Edge'),'kiss-knot-bangle':('Two|ends','One kiss')}
def smooth(p,ar,n=84,sharp=48):
    """a hand-drawn outline as a close, round one: a curve through all its points, but its real corners stay corners"""
    from scipy.interpolate import CubicSpline
    q=np.array(p,float)*[1,ar]; N=len(q); a=q-np.roll(q,1,0); b=np.roll(q,-1,0)-q; turn=np.degrees(np.abs(np.arctan2(a[:,0]*b[:,1]-a[:,1]*b[:,0],(a*b).sum(1)))); at=[i for i in range(N) if turn[i]>sharp]
    long=np.hypot(*(np.roll(q,-1,0)-q).T); whole=long.sum(); out=[]
    if not at: t=np.r_[0,np.cumsum(long)]; c=CubicSpline(t,np.vstack([q,q[:1]]),bc_type='periodic'); out=[c(x) for x in np.linspace(0,whole,n,endpoint=False)]
    for i,s in enumerate(at):
        e=at[(i+1)%len(at)]; e=e if e>s else e+N; ids=[x%N for x in range(s,e+1)]; t=np.r_[0,np.cumsum(long[ids[:-1]])]; c=CubicSpline(t,q[ids],bc_type='natural'); out+=[c(x) for x in np.linspace(0,t[-1],max(3,round(n*t[-1]/whole)),endpoint=False)]
    return [[round(float(x),5),round(float(y)/ar,5)] for x,y in out]
def door(k):
    """the outline she is seen through. A pearl or a polished face opens in its own shape, from the middle outwards"""
    d=DOOR[k]; o={a:(d[a] if a=='roll' else [list(z) for z in d[a]]) for a in ('clip','clear','roll') if d.get(a)}
    if d.get('kind')=='skin': o|=dict(clip=smooth(d['clip'],JEWEL[k]['ar']),polish=True)
    return o
GROUND=json.load(open('ground.json')) if os.path.exists('ground.json') else {}
NEAR=json.load(open('near2.json')) if os.path.exists('near2.json') else {}                          # shade.py makes it out of near.json
def mini(k):
    """the jewel itself, small enough to travel inside the page (about 3 KB): on a slow line it is there with the words, and the large photo only makes it sharp"""
    import io,base64
    import cv2
    a=np.asarray(Image.open(f'app2/public/p/{k}-jewel.webp').convert('RGBA')).astype(np.float32)/255; w=min(240,round(144*max(1,REST[k]['w']/1.3))); size=(w,max(8,round(w*a.shape[0]/a.shape[1])))
    A=cv2.resize(a[...,3],size,interpolation=cv2.INTER_AREA); c=cv2.resize(a[...,:3]*a[...,3:],size,interpolation=cv2.INTER_AREA)
    # the colour carried on under the see-through dots, so no wrong one shines through at the edge
    d,m=c.copy(),A.copy()
    for r in (1.2,3,9,24): g=cv2.GaussianBlur(m,(0,0),r); e=cv2.GaussianBlur(d,(0,0),r); t=np.clip(m*4,0,1); n=e/np.maximum(g,1e-4)[...,None]; d=d*t[...,None]+n*(1-t)[...,None]*np.maximum(g,.001)[...,None]; m=np.maximum(m*t,g*(1-t))
    C=np.where(A[...,None]>.02,c/np.maximum(A,.02)[...,None],d/np.maximum(m,1e-4)[...,None])
    im=Image.fromarray((np.dstack([np.clip(C,0,1),A])*255).round().astype(np.uint8),'RGBA'); o=io.BytesIO(); im.save(o,'WEBP',quality=42,alpha_quality=40,method=6,use_sharp_yuv=True); return 'data:image/webp;base64,'+base64.b64encode(o.getvalue()).decode()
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
def band(her):
    """what a necklace covers of anything behind it: at forty places across, from how high to how low, in centimetres of her"""
    g=her['gem']; x0,y0,x1,y1=g['box']; W=her['bust']['w']; H=W*her['ar']; a=np.asarray(Image.open('app2/public/'+g['src']).convert('RGBA'))[...,3]>110; h,w=a.shape; o=[]
    for i in range(40):
        c=a[:,int(i*w/40):max(int((i+1)*w/40),int(i*w/40)+1)].mean(1)>.35; y=np.nonzero(c)[0]
        if len(y)<2: continue
        # loops of a clasp lie apart from the strand: what is open between them is not counted as covered
        full=c[y[0]:y[-1]+1].mean(); lo,hi=(y[0],y[-1]+1) if full>.55 else (y[-1]+1-c.sum(),y[-1]+1)
        o.append([round((x0+(i+.5)/40*(x1-x0))*W,2),round((y0+lo/h*(y1-y0))*H,2),round((y0+hi/h*(y1-y0))*H,2)])
    return o
# the flat top of the stone the camera goes into, as it lies on the close-up: eight corners, clockwise, in dots of 1288. On the butterfly it is the wing.
TABLE={k:[(316,822),(364,818),(377,829),(377,918),(366,932),(313,940),(301,928),(300,834)] for k in BAG}|{'emerald-carre-bracelet':[(588,399),(629,398),(725,462),(737,486),(610,559),(583,559),(460,489),(473,469)],
 'petite-bow-studs':[(609,392),(708,358),(725,425),(725,553),(682,603),(611,577),(556,520),(554,444)],'prism-pear-drop-hoops':[(597,474),(622,474),(651,532),(664,590),(642,634),(590,640),(561,602),(564,536)],
 'emerald-deco-hoops':[(415,591),(449,566),(613,612),(648,650),(648,797),(613,822),(449,810),(415,770)],'lilac-papillon-ring':[(663,685),(671,545),(748,397),(834,303),(905,262),(918,298),(917,605),(884,658)]}
def lights(k):
    """how light the darkest, the middle and the lightest facets of that window are"""
    from PIL import ImageDraw
    im=Image.open(f'app2/public/p/{k}-jewel.webp').convert('RGB'); m=Image.new('L',im.size); s=im.width/1288; ImageDraw.Draw(m).polygon([(x*s,y*s) for x,y in TABLE[k]],fill=255)
    l=(np.asarray(im).astype(np.float32)/255@np.array([.299,.587,.114],np.float32))[np.asarray(m)>0]; return [round(float(q),3) for q in np.quantile(l,(.05,.5,.95))]
# from where to where the jewel goes across each photo, as shares of its width; those marked with a third value run off its top or bottom
SPAN={'still':{k:(.16,.84) for k in BAG}|{'bold-dome-huggies':(.18,.80),'petite-bow-studs':(.12,.82),'prism-pear-drop-hoops':(.36,.66),'monochrome-enamel-hoops':(.32,.66),'bold-nocturne-drops':(.26,.78),'heart-solitaire-huggies':(.35,.60),'emerald-deco-hoops':(.27,.74),
 'pearl-legacy-necklace':(.28,.725),'two-tone-heart-snake-chain':(.125,.885),'molten-panel-bracelet':(.295,.73),'lilac-papillon-ring':(.265,.82),'emerald-carre-bracelet':(.125,.865),'kiss-knot-bangle':(.14,.87)},
 'macro':{k:(.18,.56,1) for k in BAG}|{'bold-dome-huggies':(.20,.80),'petite-bow-studs':(.09,.94),'prism-pear-drop-hoops':(.33,.89),'monochrome-enamel-hoops':(.29,.75),'bold-nocturne-drops':(.155,.815),'heart-solitaire-huggies':(.19,.80),'emerald-deco-hoops':(.16,.98),
 'pearl-legacy-necklace':(.27,.63,1),'two-tone-heart-snake-chain':(.145,.86),'molten-panel-bracelet':(.24,.86),'lilac-papillon-ring':(.125,.885),'emerald-carre-bracelet':(.24,.62,1),'kiss-knot-bangle':(.24,.79)}}
def small(k,ps):
    """its photographs as the shop took them, in one narrow picture: a square of each, 132 dots high"""
    n=132; S=Image.new('RGB',(n*len(ps),n))
    for i,p in enumerate(ps):
        im=Image.open('app2/public/'+p['src']).convert('RGB'); w,h=im.size; mid=(p['span'][0]+p['span'][1])/2; z=1.
        if p['of']=='worn': z=.6; cy=(HER2[k]['fy'] if k in HER2 and not p.get('her') else PEOPLE[k]['gem']['box'][1]/2+PEOPLE[k]['gem']['box'][3]/2)
        else: cy=.5 if p['of']=='close' else (STAND[k]['box'][1]+STAND[k]['box'][3])/2*w/h
        c=round(w*z); x=min(max(0,round(mid*w-c/2)),w-c); y=min(max(0,round(cy*h-c/2)),max(0,h-c)); S.paste(im.crop((x,y,x+c,min(h,y+c))).resize((n,n),Image.LANCZOS),(i*n,0))
    f=f'app2/public/p/{k}-small.webp'; S.save(f,'WEBP',quality=80,method=6); return f'p/{k}-small.webp'
def view(k,f,fx):
    """how close a photo is opened: its jewel from side to side"""
    if f not in SPAN: x=.62 if f=='her' else fx; return dict(span=[round(x-.18,3),round(x+.18,3)])
    return dict(span=list(SPAN[f][k][:2]))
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
    if 'bust' in d['her']: d['her']['bust']=dict(d['her']['bust'],band=band(d['her']),**({'pale':True} if k=='pearl-legacy-necklace' else {}))
    if p['handle'].endswith('-ring'): d['size']='US 6, Indian 12'                      # the shop's own words: seoContent.ts, and US 6 is what is in stock
    if p['handle'] in SIZE or k in SIZE: d['size']=SIZE.get(k) or SIZE[p['handle']]    # and whom a bracelet fits, in the shop's words too
    if k in CALLED: d['word']=CALLED[k]
    if p['handle'] in MEASURE: d['fits']=MEASURE[p['handle']]
    if k in WORD:
        r=dict(REST[k]); top,foot=seen(k,r); d|=dict(word=WORD[k],jewel=dict(src=JEWEL[k]['src'],mini=mini(k),ar=JEWEL[k]['ar'],**r,top=top,foot=foot,**(dict(near=NEAR[k],shade=f'p/{k}-shade.webp') if k in NEAR else {}),door=door(k),**(dict(ground=GROUND[k]) if k in GROUND else {}),light=lamp(k)))
        d['her']['duo']=q['duo']; 
        if k in BAG: d['jewel']['gaps']=GAPS                                                  # so a thumb can turn it to the next colour stone by stone
        if k in TABLE:
            o=d['jewel']['door']; o|=dict(table=[[round(x/1288,5),round(y/1288/d['jewel']['ar'],5)] for x,y in TABLE[k]],tone=lights(k)); o|=dict(roll=13) if k in BAG else {}      # the camera comes to stand upright before it
        d['jewel']['door']['say'],last=SAYS.get(k,('One|stone',f"Of {p.get('links')}")); d['jewel']['last']=last
        # ivory letters are lost on bright gold, black ones on black enamel
        if k in ('molten-panel-bracelet','kiss-knot-bangle','bold-dome-huggies','bold-nocturne-drops'): d['jewel']['door']['dim']=True
        if k=='monochrome-enamel-hoops': d['jewel']['door']['right']=True
        d['her']['mini']=hermini(k,'on' if k in TABLE or 'polish' in d['jewel']['door'] else 'duo'); d|=dict(made=MADE[k],fits=FITS[k],peek=f'p/{k}-peek.webp',**({'check':CHECK[k]} if k in CHECK else {}))
        d|={a:p[a] for a in ('blurb','about','details','care','guide') if p.get(a)}; d|=dict(real=REAL[k],coat=coat(p)); d['with']={a:sorted(lead(p,[h for h in b if h!='toggle-link-chain']),key=lambda h: (not SHOWN(h),h=='molten-panel-bracelet')) for a,b in p['with'].items()}
        ps=([('her','worn'),('still','still'),('macro','close'),('wrist','worn')] if k in BAG else [('still','still'),('worn','worn'),('macro','close')]); said=dict(her=', worn',wrist=', worn',worn=', worn',still='',macro=', close up')
        d['photos']=[dict(src=f'p/{k}-{f}.webp',ar=round((lambda s:s[1]/s[0])(Image.open(f'app2/public/p/{k}-{f}.webp').size),4),say=p['name']+said[f],of=o,**view(k,f,d['her']['fx']),**({'her':True} if f==('wrist' if k in BAG else 'worn') else {})) for f,o in ps]
        if p.get('family'): d|=dict(family=p['family'],colour=p['colour'],link=p['link'],links=p['links'],floor=f'p/{k}-floor.webp',slim='emerald-carre-bracelet',wide='kiss-knot-bangle')
        if k=='emerald-carre-bracelet': d['wide']='navy-baguette-bracelet'
        # the promises: the whole piece on its set, the close-up with a word at each end, and the photographs in small
        s_,w_=STAND[k],WHOLE[k]; xm=(s_['box'][0]+s_['box'][2])/2; ft=s_['box'][3]-.0023; d['stand']=dict(src=s_['set'],over=s_['over'],near=s_['near'],deep=s_['deep']['long'],box=[round(v,4) for v in (xm-w_['span']/2,ft-w_['span']*w_['ar'],xm+w_['span']/2,ft)])
        d['close']=CLOSE[k]; d['small']=small(k,d['photos'])
        if k in HER2: d['her2']=HER2[k]
    out.append(d)
import pins; [pins.give(d) for d in out]
json.dump(out,open('app2/src/colour.json','w'),ensure_ascii=False,separators=(',',':')); print(len(out),'pieces,',sum('jewel' in d for d in out),'with a page,',os.path.getsize('app2/src/colour.json')//1024,'KB'); print({d['key']:(d['jewel']['top'],d['jewel']['foot']) for d in out if 'jewel' in d})
