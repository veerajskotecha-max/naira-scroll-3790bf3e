"""How wide each piece stands on the ruler (centimetres of the part that is shown), and the pieces with a picture of their own there -> more.json / calm.json.  PYTHONPATH=py python3 on/ruler.py
Measured on q/mr-*, q/mb-*, q/mn-* (q/meas.py) against the stated millimetres, the length and, for rings, the finger (open rings and US 7: 17.3 mm inside, US 6: 16.5)."""
import json,cv2,numpy as np
RING={'asscher-solitaire-ring':1.5,'baguette-eternity-band':1.45,'blush-cluster-ring':1.66,'chain-drop-dome-ring':1.55,'chevron-whisper-ring':1.6,'crystal-baguette-eternity-ring':1.45,'cushion-halo-ring':1.6,'cushion-solitaire-ring':2.05,'droplet-open-ring':2.1,'granule-dome-ring':2.8,'halo-curve-ring':2.9,'linked-trio-ring':3.25,'lumiere-oval-solitaire-ring':1.8,'marquise-baguette-open-ring':2.2,'marquise-molten-bar-ring':1.48,'mesh-band-ring':1.56,'mixed-cut-quartet-ring':2.15,'molten-wave-oval-ring':1.42,'mosaic-baguette-band':2.0,'pave-bypass-ring':2.03,'pave-wrap-ring':1.2,'pave-zigzag-ring':1.8,'pearl-ribbon-ring':2.33,'petite-pave-band':1.7,'petite-pear-solitaire-ring':2.1,'roman-numeral-trio-ring':1.5,'rose-verdant-band':2.15,'serpent-wrap-ring':2.05,'silver-dome-ring':2.8,'star-point-band':1.55,'triad-two-finger-ring':3.83,'tubogas-dome-ring':2.13,'twin-cluster-open-ring':2.0,'verdant-eternity-band':2.35,'vintage-halo-ring':1.97,'watch-link-ring':1.7,'whisper-pave-band':1.35}
WRIST={'baroque-shell-bracelet':6.8,'blush-station-bracelet':7.65,'bold-nocturne-bracelet':7.6,'clover-garland-bracelet':6.3,'confetti-carre-bracelet':5.45,'confetti-carre-bracelet-silver':5.45,'droplet-open-cuff':6.3,'duo-link-bracelet':6.3,'fine-tennis-bracelet':5.6,'heartbead-bracelet':6.35,'marquise-station-bracelet':5.5,'marquise-wheat-cuff':5.4,'north-star-bangle':5.75,'open-heart-layered-bracelet':3.7,'pearl-link-bracelet':6.1,'pearl-reverie-bracelet':6.5,'petite-riviere-bracelet':5.5,'prism-riviere-bracelet':6.0,'ribbon-bead-bracelet':5.1,'riviere-classique-bracelet':5.4,'silk-mesh-cuff':7.2,'tile-stone-bangle':5.65,'torsade-pearl-cuff':6.2}
EAR={'clover-trio-edit':2.9,'ribbon-bow-earrings':2.9,'baguette-arc-hoops':8.3,'prism-cluster-studs-silver':2.8,'molten-bloom-hoops':2.72,'framed-marquise-studs':2.83,'baguette-halo-drops':2.0,'tri-row-baguette-hoops':3.15,'pearl-drop-studs':3.87,'solitaire-pearl-drops':2.42,'solitaire-whisper-studs':2.31}
NECK={'asscher-solitaire-pendant':4.05,'baguette-tennis-necklace':4.65,'bow-and-heart-gift-set':4.9,'bow-pear-drop-necklace':3.0,'charm-box-chain':5.5,'clover-drop-pendant-necklace':2.45,'clover-garland-necklace':5.4,'cushion-bezel-pendant':4.6,'cushion-bezel-set':3.55,'first-light-set':5.3,'heartline-paperclip-necklace':5.6,'lumiere-oval-necklace':5.79,'lumiere-oval-solitaire-pendant':2.7,'marquise-drop-choker':6.6,'marquise-riviere-necklace':4.2,'molten-crystal-pendant-petite':3.1,'molten-solitaire-pendant':3.5,'pearl-crescent-pendant':1.9,'pearl-heart-layered-necklace':7.8,'petite-heart-trio-necklace':4.5,'petite-pear-solitaire-necklace':2.45,'petite-pearl-chain':3.5,'prism-pear-drop-necklace':2.8,'round-bezel-set':4.15,'round-solitaire-pendant':2.3,'serpentine-whisper-chain':5.9,'serpentine-whisper-chain-silver':5.85,'seven-stone-station-necklace':3.6,'soleil-petal-pendant':3.2,'toggle-link-chain':3.01,'trillion-bezel-set':3.6,'twin-heart-necklace':3.0,'v-bar-teardrop-necklace':3.58}
# its own picture on the ruler: from which picture of it, the part that is shown (left, top, width; in widths of the picture), how high that part is for its width, how many centimetres, where it goes out softly
OWN={'dewdrop-bezel-necklace':('jewel',[.12,.02,.78],1.17,1.76,None,'up'),'marquise-layering-set':('jewel',[0,.08,1],.57,5.7,'both',None),'pear-fringe-wave-necklace':('jewel',[.05,.22,.9],.52,3.2,'both',None),'pearl-cradle-hoops':('jewel',[.09,.055,.83],1.042,3.99,'free',None),'pearl-legacy-necklace':('whole',[.085,.36,.815],1.086,6.44,None,'up'),'two-tone-heart-snake-chain':('whole',[.155,.3,.69],.325,6.2,'both',None),
     'baroque-pearl-lariat':('rule',3,None,2.3,None,None),'teardrop-lariat':('rule',0,None,3.6,None,None),'bold-nocturne-chain':('rule',1,None,6.3,None,None),'duo-link-necklace':('rule',2,None,6.2,None,None)}
FRONT=['teardrop-lariat','bold-nocturne-chain','duo-link-necklace']
# the notes beside the parts, for the part that is shown now, and the room they need above it
PINS={'pearl-legacy-necklace':(0,[{'at':[.435,.675],'go':'left','by':16,'say':'Toggle clasp, worn at the front'},{'at':[.59,.612],'go':'right','by':26,'say':'Gold coated beads between the pearls'},{'at':[.6,.88],'go':'right','by':20,'say':'Flat baroque shell pearls, each with its own shape'}]),
      'two-tone-heart-snake-chain':(36,[{'at':[.5,.6],'go':'up','by':64,'to':'mid','say':'Five gold coated, set with clear cubic zirconia'},{'at':[.12,.46],'go':'up','by':20,'say':'Six rhodium coated'}])}
LONG={'pearl-legacy-necklace':[42,0],'two-tone-heart-snake-chain':[42,0]}
def sheet():
    """rows of 900 dots; the straight lariat is a column of 450 at the left, beside it there is room"""
    P=[cv2.imread(f'on/fr/{n}.png') for n in FRONT]; T=[]; y=0; R=[]
    for p in P: T+=[p,np.full((12,900,3),255,np.uint8)]; R.append((0,y,900,p.shape[0])); y+=p.shape[0]+12
    p=cv2.imread('on/fr/baroque-pearl-lariat-straight.png'); h=round(p.shape[0]*450/p.shape[1]); row=np.full((h,900,3),255,np.uint8); row[:,:450]=cv2.resize(p,(450,h),interpolation=cv2.INTER_AREA); T.append(row); R.append((0,y,450,h))
    I=np.vstack(T); H=I.shape[0]; cv2.imwrite('app3/public/p/rule-0.webp',I,[cv2.IMWRITE_WEBP_QUALITY,90]); print('sheet',I.shape); return [(f'p/rule-0.webp#{y/900:.5f},{h/900:.5f},{H/900:.5f}',h/w,None if w==900 else [x/900,0,w/900]) for x,y,w,h in R]
if __name__=='__main__':
    M=json.load(open('app3/src/more.json')); C=json.load(open('app3/src/calm.json')); E={p['handle']:p for p in C if p.get('handle')}; D={p['handle']:p for p in M}; A={**RING,**WRIST,**EAR,**NECK}; F=sheet(); n=0
    for h,p in D.items():
        # what stands in more.json wins where calm.json has the page's own first picture
        t=p if p.get('real') else E.get(h) if (E.get(h) or {}).get('real') else p
        if h not in A and h not in OWN: continue
        r=t.setdefault('real',{'say':[]}); r.pop('of',None)
        if h in A: r['cm']=A[h]
        else:
            k,box,ar,cm,soft,run=OWN[h]; r['cm']=cm; e=E.get(h) or {}
            if k=='rule':
                src,ar,part=F[box]; o={'src':src,'thumb':src,'ar':round(ar,4)}
                if part: o['box']=part
            else:
                q=p if p.get(k) else e; s=q[k]['src']; o={'src':s,'thumb':s,'ar':ar,'box':box}
            if soft: o['soft']=soft
            if run: o['run']=run
            r['of']=o
        if h in LONG: t['long']=LONG[h]
        if h in PINS:
            u=t if t.get('pins') else p if p.get('pins') else E[h]; u['room'],u['pins']=PINS[h]
        n+=1
    for f,X in (('more',M),('calm',C)): json.dump(X,open(f'app3/src/{f}.json','w'),ensure_ascii=False,separators=(',',':'))
    print(n,'pieces')
