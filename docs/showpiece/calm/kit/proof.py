"""What proofreading found, put right in the data of the trial, after all.py (more.json) and after data.py, words.py, arms.py (calm.json). May be run again."""
import json,re,sys
P='app3/src/'; miss=[]
FIX={
 'kiss-knot-bangle':[('18K gold coated steel','18K gold or rhodium coated steel'),('Waterproof, gold coated, assured for 3 years','Waterproof, 18K gold or rhodium coated, assured for 3 years'),('Will it stay gold?','Will it keep its colour?'),('Plating: PVD 18K gold coating, anti-tarnish','Plating: PVD 18K gold or PVD rhodium coating, anti-tarnish')],
 'heartbead-bracelet':[('Pearl, 18K gold coated','Steel beads, gold coated clasp and heart'),('Waterproof, gold coated, assured for 3 years','Waterproof, rhodium and gold coated, assured for 3 years'),('Will it stay gold?','Will it keep its colour?'),('Wear it on the days you want rhodium coated with one small gold note.','Wear it on the days you want a cool line with one small gold note.')],
 'granule-dome-ring':[('Solid gold granulation throughout','Raised granulation throughout')],
 'halo-curve-ring':[('This solid gold coated band','This gold coated band'),('Solid gold coated band','Gold coated band'),(' shaped to follow the stone rather than correct it',' shaped to follow the stone'),('opaque with chatoyant banding','opaque, with a moving sheen')],
 'cushion-halo-ring':[('A halo around a cushion cut stone, open at the back.','A cushion shaped halo round one clear stone, open at the back.')],
 'lilac-papillon-ring':[('US 6, in stock. US 5 and 7','US 6, ships within 2 weeks. US 5 and 7')],
 'first-light-set':[('A first piece of gold, and a quiet one.','A first set, and a quiet one.')],
 'baguette-halo-drops':[('gold coated metal frames both.','Both sit in gold coated metal.')],
 'heartline-paperclip-necklace':[('The PVD coating is finished in 18K gold coated over surgical stainless steel','The coating is 18K gold PVD over surgical stainless steel')],
 'bold-nocturne-bracelet':[('takes it up or down a size','makes it longer')],
 'molten-panel-bracelet':[('Rigid, polished and full of light.','Polished, and full of light.')],
 'marquise-molten-bar-ring':[(' across the finger in the toi et moi form',' across the finger')],
 'charm-box-chain':[('cylindrical barrel rondelle at the front','barrel shaped bead at the front'),('Cylindrical barrel rondelle','Barrel shaped bead')],
 'nazar-cable-bangle':[('rondelles','rings'),('rondelle','ring')],
 'baroque-bloom-cuff':[('Terminal one:','One end:'),('Terminal two:','Other end:')],
 'cascade-pear-drop-earrings':[('coated collets','coated settings'),('coated collet','coated setting')],
 'blush-station-bracelet':[('Finish: Extender chain with','Extender: A chain with')],
 'molten-wave-ear-cuff':[('15 mm across, no piercing','15 mm across'),('Poured gold, no piercing needed.','A molten wave, no piercing needed.')],
 'marquise-layering-set':[('40 cm long, with 5 cm more on the extender.',None)],
 'marquise-drop-choker':[('A clean collar with one long thought.','A close collar with one long drop.'),('Metal: Gold, with a PVD 18K gold coating, or rhodium coated','Metal: 18K gold coated or rhodium coated, both PVD')],
 'torsade-huggies':[('gold coated, close to the lobe and easy to wear every day.','They are gold coated, sit close to the lobe and are easy to wear every day.')],
 'triple-dawn-cuff':[(', hypoallergenic, nickel free and lead free',''),('in bold polished gold coated,','in bold, polished, gold coated metal,')],
 'verdant-drop-earrings':[('Copper alloy with cubic zirconia inlay, finished in silver coated','Copper alloy with cubic zirconia inlay')],
 'petite-square-huggies':[('set along its sides, two on each side','set along its sides'),('on each hoop, two on each side','on each hoop')],
 'petite-riviere-bracelet':[('Stones of 2 mm in a line 2 mm wide, with an extender of 5 cm.','With an extender of up to 5 cm.')],
 'solitaire-drop-huggies':[('About 20 mm long, the stone sits just below the lobe and moves when you do.','The earring is about 20 mm long; the stone sits just below the lobe and moves when you do.')],
 'pearl-crescent-pendant':[('Pearl source: Shell pearl',None)],
 'torsade-pearl-cuff':[('17 cm long.',None)],
 'verdant-circlet-studs':[('where one bold ear is enough','where one bold pair of earrings is enough')],
 'textured-gold-hoops':[('An arc that builds as it climbs.','Fluted gold and small clear stones, in turns.')],
 'two-tone-heart-snake-chain':[('42 cm long, so it does not fit your phone.','42 cm long. The ruler shows its front.')],
 'pearl-legacy-necklace':[(', so it does not fit your phone.','. The ruler shows its front.')],
 'serpentine-whisper-chain-silver':[('One stone, one smooth line of rhodium coated. The same piece as our Serpentine Whisper Chain, taken cool.','One stone on one smooth line. The same piece as our Serpentine Whisper Chain, in a silver tone.')],
 'roman-numeral-trio-ring':[('Gold and rhodium coated','Gold, rose gold and rhodium coated'),('Waterproof, gold and rhodium coated, assured','Waterproof, gold, rose gold and rhodium coated, assured'),('Sizes: US 6, 7 and 8','Sizes: US 6 to 9')],
 'toggle-link-chain':[('so the gold coated holds through daily wear','so the gold holds through daily wear')],
 'north-star-bangle':[('In bright rhodium coated or warm gold coated.','In a bright rhodium or a warm gold finish.'),('Stack the rhodium coated and the gold together','Stack the rhodium and the gold together')],
 'star-point-band':[('It comes in gold coated or rhodium coated, in US sizes 5 to 8.','It comes gold coated or rhodium coated, in US sizes 5 to 9.')],
 'open-heart-layered-bracelet':[('just polished gold coated that layers by itself','just polished gold that layers by itself')],
 'duo-link-necklace':[('Gold and rhodium coated, in one line.','Two tones, in one line.'),('links in gold coated and rhodium coated','links, gold coated and rhodium coated')],
 'duo-link-bracelet':[('Gold and rhodium coated, in one line.','Two tones, in one line.'),('links in gold coated and rhodium coated','links, gold coated and rhodium coated')],
 'amethyst-filament-bracelet-silver':[('A fine line of purple, rhodium coated.','A fine line of purple in a silver tone.')],
}
FIX['baroque-shell-bracelet']=FIX.get('baroque-shell-bracelet',[])+[('findings','metal parts')]
FIX['pearl-legacy-necklace']+=[('findings','metal parts')]
FINE=[ # a finish is said as a finish, not as if it were a metal
 (re.compile(r'(?<![\w-])In warm gold or bright rhodium coated(?=[.;,])'),'In a warm gold or a bright rhodium finish'),
 (re.compile(r'^Finish: (Polished|Bright) ((?:warm |rose )?(?:gold|rhodium) coated)$'),r'Finish: \1, \2'),
 (re.compile(r'((?:\bin|\bof)(?: thick,? smooth)? (?:polished |warm |bright |bold )*(?:gold|rhodium) coated)(?= (?:or|and|with|frames|ends|so|that|is|sweeps)\b|[,.;:]| from\b)(?! or rhodium coated)'),r'\1 metal'),
 (re.compile(r'^Sizes: US 5, 6, 7 and 8$'),'Sizes: US 5 to 9'),
 (re.compile(r'^18K gold, PVD coated$'),'18K gold coated'),
]
SKIP={'src','thumb','tile','with','like','mark','handle','on','near'}
def run(f):
    D=json.load(open(P+f)); n=0
    for c in D:
        h=c['handle']; fix=FIX.get(h,[]); hit=set(); blob=json.dumps(c,ensure_ascii=False).replace('\u00a0',' ').replace('\u2060','')
        def one(s):
            nonlocal n
            flat=s.replace('\u00a0',' ').replace('\u2060','')
            for i,(a,b) in enumerate(fix):
                if a in flat:
                    hit.add(i); n+=1
                    if b is None: return None
                    s=flat=flat.replace(a,b)
            for r,b in FINE:
                t=r.sub(b,flat)
                if t!=flat: n+=1; s=flat=t
            return re.sub(r'(\d) (mm|cm)\b','\\1\u00a0\\2',s) if '\u00a0' not in s else s
        def walk(o):
            if isinstance(o,str): return one(o)
            if isinstance(o,list): return [y for y in (walk(x) for x in o) if y is not None]
            if isinstance(o,dict): return {k:(v if k in SKIP else walk(v)) for k,v in o.items()}
            return o
        new=walk({k:v for k,v in c.items()}); c.clear(); c.update(new)
        if len(c)>9: miss.extend((h,a) for i,(a,b) in enumerate(fix) if i not in hit and not (b and b in blob))
    json.dump(D,open(P+f,'w'),ensure_ascii=False,separators=(',',':')); return n
print(run('more.json'),run('calm.json')); print('not found:',[m for m in miss]) if miss else None
# Real pearls and mother of pearl: the plating may be waterproof, a pearl is not. Neither its page nor the filter promises it.
PEARL=['filigree-bloom-studs','pearl-link-bracelet','pearl-reverie-bracelet','baroque-bloom-cuff']
D=json.load(open(P+'more.json'))
for c in D:
    if c['handle'] not in PEARL: continue
    shell=c['handle']=='baroque-bloom-cuff'
    if (c.get('metal') or '').startswith('Waterproof, '): c['metal']=c['metal'][12:].capitalize()
    c['stays']['say']=['It is made not to tarnish.' if 'waterproof' in s else s for s in c['stays']['say']]
    c['details']=[(('Care: Best kept dry, as %s is. Keep it away from perfume and harsh chemicals, wipe it with a soft dry cloth and store it flat in its pouch.'%('mother of pearl' if shell else 'every real pearl')) if d.startswith('Care: ') else d) for d in c['details']]
json.dump(D,open(P+'more.json','w'),ensure_ascii=False,separators=(',',':'))
S=json.load(open(P+'shop.json'))
for c in S['cards']:
    if set(c['of'])&set(PEARL): c['words']=[w for w in c['words'] if w!='Waterproof']
json.dump(S,open(P+'shop.json','w'),ensure_ascii=False,separators=(',',':'))
# What is under the coat, where the shop's own text says it: it stands beside the coat, not only further down. Where the text names another metal, or none, nothing is added.
A,B=[json.load(open(P+f)) for f in ('more.json','calm.json')]; k={p['handle']:p for p in B}; steel=0
for p in A:
    q={**k.get(p['handle'],{}),**p}; mat=[d for d in q.get('details') or [] if re.match(r'(Material|Metal|Base)',d)]
    if p['handle']=='heartbead-bracelet' or not any(re.search('stainless steel',d,re.I) and not re.search('alloy|brass|copper|sterling',d,re.I) for d in mat): continue
    for c in (p,k.get(p['handle'],{})):
        for key in ('metal','made'):
            v=c.get(key)
            if v and 'coated' in v and 'steel' not in v.lower(): i=v.rindex('coated')+6; c[key]=v[:i]+' steel'+v[i:]; steel+=1
for f,D in (('more.json',A),('calm.json',B)): json.dump(D,open(P+f,'w'),ensure_ascii=False,separators=(',',':'))
print('steel said:',steel)
