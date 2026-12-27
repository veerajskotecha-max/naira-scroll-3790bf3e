"""Every piece of the shop for the trial:  python3 calm/all.py [pictures|data]   (from trial/, PYTHONPATH=py)
 pictures: ../all/tile/* -> public/p/s-<nnn>.webp (one piece: close by, whole, her, its other colours, one under the other), g-<nn>.webp and h-<nn>.webp (the shop: the pieces, and her in them), marks.webp
 data: src/more.json (the pieces without a page of their own so far), src/shop.json (the shop's cards)"""
import sys,json,os,re,pickle
import numpy as np, cv2
from multiprocessing import Pool
T='S/'; A=T+'all/'; P=T+'trial/app3/public/p/'
O=json.load(open(A+'order.json')); R=json.load(open(A+'roles.json')); M=json.load(open(A+'more.json')); CM=json.load(open(A+'cms.json')); L=json.load(open(A+'logic.json')); F=json.load(open(T+'families.json'))
calm=json.load(open(T+'trial/app3/src/calm.json')); PAGE={p['handle'] for p in calm if p.get('jewel')}; OLD={p['handle']:p for p in calm}
W=900; GAP=6; N=6
CM.update({'petal-flower-studs':2.4,'tri-row-baguette-hoops':2.75,'pearl-drop-studs':4.2}); CM.pop('open-heart-layered-bracelet',None); CM.pop('pearl-cradle-hoops',None)    # wider than a phone
# their close-up shows a part that says little, or loses some of it: the whole piece comes first
WHOLE={'cascade-pear-drop-earrings','clover-drop-earrings','heart-solitaire-drop-studs','quartet-round-drop-earrings','baroque-shell-bracelet','north-star-bangle','baguette-tennis-necklace','riviere-eternal-bracelet','clover-trio-edit','halo-curve-ring',
 'lotus-pear-drop-studs','lumiere-oval-necklace','teardrop-lariat','star-point-band','pearl-ribbon-ring','round-bezel-set','cushion-bezel-set','trillion-bezel-set'}
# the whole piece says more than its close-up, so it comes first; the close-up stays as the second
FIRST={'open-heart-layered-bracelet','marquise-drop-choker'}
# its close-up and the whole of it are one photograph: it is shown once
PAIR={'verdant-cushion-studs','clover-petal-huggies','solitaire-drop-huggies','riviere-huggies-silver'}      # the close-up shows one of them
SAME={'cushion-bezel-set','trillion-bezel-set','round-bezel-set','baguette-tennis-necklace','baguette-huggies','chain-drop-dome-ring'}
MORE={h:[f'x{i+1}' for i in range(len(v))] for h,v in json.load(open(T+'trial/r24/extra.json')).items()}      # further photographs (r24/extra.py)
STUDS={'round-bezel-set','cushion-bezel-set','trillion-bezel-set'}
# the colour or metal she has on in the photo, read off each one
WORN={'baguette-huggies':'Ruby','fish-drop-earrings':'Blue','petal-flower-studs':'Gold','baguette-tennis-necklace':'Crystal','marquise-drop-choker':'Gold','aquarelle-riviere-bracelet':'Royal Blue','baguette-tennis-bracelet':'Ruby','bougainvillea-vine-bracelet':'White','clover-garland-bracelet':'Pink','droplet-open-cuff':'Gold','kiss-knot-bangle':'Gold','north-star-bangle':'Silver','silk-mesh-cuff':'Gold','triple-coil-wrap-bangle':'Gold and Silver','baguette-eternity-band':'Emerald','chain-drop-dome-ring':'Gold','droplet-open-ring':'Silver','granule-dome-ring':'Gold and Silver','linked-trio-ring':'Gold','mesh-band-ring':'Gold','star-point-band':'Gold','tubogas-dome-ring':'Gold','watch-link-ring':'Gold'}
J={h:json.load(open(A+f'tile/{h}.json')) for h in O}
def soft(im,edge,part=.09):
    """what the photo cuts off goes out softly"""
    h,w=im.shape[:2]; m=np.ones((h,w),np.float32); n=int(part*w); r=np.linspace(0,1,n)**1.4; r=r*r*(3-2*r)
    if 't' in edge: m[:n]*=r[:,None]
    if 'b' in edge: m[h-n:]*=r[::-1,None]
    if 'l' in edge: m[:,:n]*=r[None]
    if 'r' in edge: m[:,w-n:]*=r[None,::-1]
    return (im*m[...,None]+255*(1-m[...,None])).round().astype(np.uint8)
def tile(h,n):
    im=cv2.imread(A+f'tile/{h}-{n}.png')
    if h=='riviere-eternal-bracelet': return im
    if n=='close': return soft(im,''.join(e for e in J[h]['cedge'] if e in 'tb'))
    if n=='whole': return soft(im,J[h]['edge'])
    if n[0]=='v': return soft(im,J[h][n]['edge'])
    return im
def stack(ims,out,q):
    """one under the other, each with a strip of its own edge round it so that no neighbour shines in"""
    a=[]
    for i,im in enumerate(ims):
        if i: a.append(np.repeat(ims[i-1][-1:],GAP//2,0)); a.append(np.repeat(im[:1],GAP//2,0))
        a.append(im)
    cv2.imwrite(P+out,np.vstack(a),[cv2.IMWRITE_WEBP_QUALITY,q])
def refs(name,hs,w):
    high=sum(hs)+GAP*(len(hs)-1); y=0; o=[]
    for h in hs: o.append(f'p/{name}#{y/w:.5f},{h/w:.5f},{high/w:.5f}'); y+=h+GAP
    return o
vs=lambda h:sorted((r for r in R[h] if r[0]=='v' and r in J[h]),key=lambda r:int(r[1:]))
def parts(h): return (['whole'] if h in WHOLE else ['close','whole'])+(['her'] if R[h]['h'] is not None else [])+vs(h)+MORE.get(h,[])
new=[h for h in O if h not in PAGE]; NAME={h:f's-{i:03d}.webp' for i,h in enumerate(new)}
size=lambda h,n:(1125 if n=='whole' or n[0] in 'vx' else round(J[h]['car']*W) if n=='close' else round(J[h]['har']*W))
STRIP={h:dict(zip(parts(h),refs(NAME[h],[size(h,n) for n in parts(h)],W))) for h in new}
# pages from before: her photograph framed like all the others, the whole ear in it
EVEN={'bold-dome-huggies','petite-bow-studs','prism-pear-drop-hoops','monochrome-enamel-hoops','bold-nocturne-drops','heart-solitaire-huggies','emerald-deco-hoops','emerald-halo-c-hoops','pearl-double-halo-studs'}
EVEN=sorted(h for h in EVEN if R[h]['h'] is not None); HER={h:(f's-9{i:02d}.webp',refs(f's-9{i:02d}.webp',[size(h,'her')],W)[0]) for i,h in enumerate(EVEN)}
# the shop: one card for all colours of a piece; best sellers first, what is sold out last
fam={x['handle']:f for f in F for x in f['members']}; cards=[]; seen=set()
for h in O:
    if h in seen: continue
    of=[x['handle'] for x in fam[h]['members']] if h in fam else [h]; seen|=set(of); s=sum(M[x]['shop']['sold'] for x in of); live=any(not M[x].get('out') and not M[x].get('pre') for x in of)
    of.sort(key=lambda x:(bool(M[x].get('out')),-M[x]['shop']['sold'])) if h in fam else None
    cards.append((not live and all(M[x].get('out') for x in of),not live,-s,h,of))
cards.sort(key=lambda c:c[:3])
# two of a kind do not stand next to one another at the top
def mix(cs):
    out=[]; cs=list(cs)
    while cs:
        last={M[c[3]]['shop']['cat'] for c in out[-2:]}
        i=next((i for i,c in enumerate(cs[:9]) if M[c[3]]['shop']['cat'] not in last),0); out.append(cs.pop(i))
    return out
cards=mix([c for c in cards if not c[1]])+[c for c in cards if c[1]]
seq=[c[4][0] for c in cards]; seq+=[x for c in cards for x in c[4][1:]]
GRID={}
for i,h in enumerate(seq):
    k,j=divmod(i,N); n=min(N,len(seq)-k*N); GRID[h]=[refs(f'g-{k:02d}.webp',[650]*n,520)[j],refs(f'h-{k:02d}.webp',[650]*n,520)[j] if R[h]['h'] is not None else None]
# the further photographs of the pages from before: four to a picture
LATER=[(h,n) for h in O if h in PAGE for n in MORE.get(h,[])]+[('gift','box')]; SHEET={}
for i,(h,n) in enumerate(LATER): k,j=divmod(i,4); SHEET[h,n]=refs(f'x-{k}.webp',[1125]*min(4,len(LATER)-4*k),W)[j]
SHEET['box']=SHEET[LATER[-1]]
def one(j):
    cv2.setNumThreads(1); kind,x=j
    if kind=='x': stack([tile(*q) for q in LATER[4*x:4*x+4]],f'x-{x}.webp',84); return
    if kind=='e': stack([tile(x,'her')],HER[x][0],84); return
    if kind=='s': stack([tile(x,n) for n in parts(x)],NAME[x],84); return
    hs=seq[x*N:x*N+N]
    if kind=='g': stack([cv2.resize(tile(h,'whole'),(520,650),interpolation=cv2.INTER_AREA) for h in hs],f'g-{x:02d}.webp',84)
    else: stack([cv2.imread(A+f'tile/{h}-on.png') if R[h]['h'] is not None else np.full((650,520,3),255,np.uint8) for h in hs],f'h-{x:02d}.webp',80)
# the marks: a stone each
def marks():
    got=pickle.load(open(A+'marks.pkl','rb')); G=T+'filters/public/look/stones/'; m={f[:-4]:cv2.resize(cv2.imread(G+f),(96,96),interpolation=cv2.INTER_AREA) for f in sorted(os.listdir(G))}
    for (h,t),g in got.items():
        if h in fam: m[h]=g
        elif h in M and M[h].get('choice'): m[f'{h}:{t}']=g
    c=cv2.imread(T+'stones/all/champagne-carre-bracelet__0.jpg'); m['champagne-carre-bracelet']=cv2.resize(c[392:470,288:366],(96,96),interpolation=cv2.INTER_CUBIC)
    q=[m['blush-carre-bracelet'],m['emerald-carre-bracelet'],m['rouge-riviere-bracelet'],m['amethyst-carre-bracelet']]; z=np.zeros((96,96,3),np.uint8); z[:48,:48],z[:48,48:],z[48:,:48],z[48:,48:]=[cv2.resize(i,(48,48),interpolation=cv2.INTER_AREA) for i in q]; m['confetti-carre-bracelet']=m['confetti-carre-bracelet-silver']=z
    return m
MK=marks(); MREF=dict(zip(MK,refs('marks.webp',[96]*len(MK),96)))
TONE={'Crystal':'clear','Rose tone':'rose','Amethyst':'violet','Rouge':'red','Vert':'green','Verdant':'green','Midnight':'blue','Navy':'blue','Noir':'black','Gold':'gold','Silver':'silver'}
METAL={'gold','silver','rose'}
# what a look at the photo says otherwise: without, with
EYE={'prism-riviere-bracelet':(('clear',),()),'nazar-cable-bangle':(('clear',),()),'mint-pear-drop-earrings':(('clear',),('green',)),'clover-garland-necklace':(('clear',),('red',)),'marquise-layering-set':((),('clear',)),'heartbead-bracelet':(('silver',),('gold',)),'prism-cluster-studs-silver':((),('violet','pink'))}
CLEAR=re.compile(r'\bclear\b(?! coat)',re.I)
def tones(h):
    """what the filter knows of a piece: its metal, read off its own words where nobody had put it in; and that its stones are clear, if they have no colour"""
    q=M[h]; t=list(q['shop']['tones']); say=(q.get('metal','')+' '+q.get('made','')).lower()
    if not METAL&set(t):
        if 'gold' in say: t.append('gold')
        if 'rhodium' in say or h=='petite-bow-studs': t.append('silver')
    text=' '.join(q.get('details') or [])+' '+(q.get('about') or '')+' '+(q.get('made') or '')
    if 'clear' not in t and not set(t)-METAL-{'pearl'} and (CLEAR.search(text) or 'crystal' in h) and 'irconia' in text+' '+h.replace('crystal','irconia'): t.append('clear')
    less,more=EYE.get(h,((),())); return [x for x in t if x not in less]+[x for x in more if x not in t]
PRICES=[('p1','Under ₹1,000',0,1000),('p2','₹1,000 to ₹1,500',1000,1500),('p3','Over ₹1,500',1500,1e9)]
def data():
    out=[]
    for h in O: M[h]['shop']['tones']=tones(h); M[h]['shop']['words']=[*M[h]['shop']['words'],*[k for k,_,a,b in PRICES if a<=M[h]['price']<b]]
    # these three cannot be seen on her at once: the chain hangs where the cuff's arm would lie
    for h in ('crystal-pear-ear-cuff','pear-point-open-cuff'): M[h]['with']['neck']=[x for x in M[h]['with']['neck'] if x!='bold-nocturne-chain']
    # what goes with it is of the same metal, if there is any
    for h in O:
        m=METAL&set(M[h]['shop']['tones'])
        for a,l in (M[h].get('with') or {}).items(): M[h]['with'][a]=sorted(l,key=lambda x: not(x in M and m&set(M[x]['shop']['tones'])))
    whole=lambda h,ref,j,thumb:{'src':ref,'thumb':thumb,'ar':round(j['box'][3]*1.25/j['box'][2],4),'box':[j['box'][0],round(j['box'][1]*1.25,4),j['box'][2]]}
    for h in O:
        q=json.loads(json.dumps(M[h])); q['name']=re.sub(r'\s[—–-]\s',', ',q['name']); q.pop('shop'); q.pop('how',None); q['tile']={'piece':GRID[h][0],**({'on':GRID[h][1]} if GRID[h][1] else {})}
        if h in fam:
            q['family']=fam[h]['name']; q['colour']=next(x['colour'] for x in fam[h]['members'] if x['handle']==h); q['mark']=MREF.get(h) or MREF[TONE[q['colour']]]
        for c in q.get('choice',[]):
            for o in c['of']:
                if c['name']!='Size': o['mark']=MREF.get(f"{h}:{o['say']}") or MREF[o['tone']]
                s=o.pop('show',None)
                if h in STRIP and s and s!='h':
                    n='whole' if s=='w' else s
                    if n in STRIP[h]: o['whole']=whole(h,STRIP[h][n],J[h] if n=='whole' else J[h][n],STRIP[h][n]); o['tile']=GRID[h][0] if n=='whole' else STRIP[h][n]
                o={k:v for k,v in o.items() if v is not None}
            c['of']=[{k:v for k,v in o.items() if v is not None} for o in c['of']]
        if h in PAGE:
            her={**({'in':WORN[h]} if h in WORN else {}),**({'near':HER[h][1],'tall':J[h]['har']} if h in HER else {})}; q['small']=whole(h,GRID[h][0],J[h],GRID[h][0]); out.append({**{k:q[k] for k in('handle','tile','small','mark','out','pre','choice','ok','like') if k in q},**({'her':her} if her else {})}); continue
        s=STRIP[h]; j=J[h]; q['whole']={**whole(h,s['whole'],j,GRID[h][0]),**({'part':True} if j['edge'] else {})}
        if h in CM: q['real']['cm']=CM[h]
        first='whole' if h in WHOLE|FIRST else 'close'; ar=1.25 if first=='whole' else j['car']; e='' if first=='whole' else j['cedge']; lr=[x for x in 'lr' if x in e]
        st={'w':[1 if len(lr)>1 else .62,1.3],'k':round(1/ar,3),'ax':0 if lr==['l'] else 1 if lr==['r'] else .5,'mid':round(ar/2,3)} if lr else {'w':[.5,1.0],'k':round(.96/ar,3),'ax':.5,'mid':round(ar/2,3)} if h=='riviere-eternal-bracelet' else {'w':[.42,1.04],'k':round((1.12 if first=='whole' and 'b' not in j['edge'] else 1)/ar,3),'ax':.5,'mid':round(ar/2,3)}; st['x']=st['ax']; q['jewel']={'src':s[first],'ar':ar,'stand':st,**({'whole':True} if first=='whole' else {})}
        q['her']={'on':s.get('her',s['whole']),'near':s.get('her'),'tall':j.get('har'),'ar':j.get('har',1.25),'fx':.5,'fy':.5,**({'in':WORN[h]} if h in WORN else {})}
        ph=[] if h in WHOLE else [{'src':s['close'],'ar':j['car'],'say':'Close up','of':'close'}]
        if h not in SAME or h in WHOLE: ph.append({'src':s['whole'],'ar':1.25,'say':'Further away' if q['whole'].get('part') else 'The pair' if h in PAIR else 'The whole piece','of':'whole'})
        if h in FIRST: ph.reverse()
        if 'her' in s: ph.append({'src':s['her'],'ar':j['har'],'say':'She wears it','of':'worn'})
        ph+=[{'src':s[v],'ar':1.25,'say':next((o['say'] for c in q.get('choice',[]) for o in c['of'] if o.get('tile')==s[v]),'The studs' if h in STUDS else 'In another colour'),'of':'whole'} for v in vs(h) if int(v[1:]) not in (R[h]['w'],R[h]['c'])]; q['photos']=ph; q['stays'].pop('photo',None); out.append(q)
    json.dump(out,open(T+'trial/app3/src/more.json','w'),ensure_ascii=False,separators=(',',':'))
    lab={w['key']:w for w in L['words']}; words=[{k:lab[w][k] for k in('key','label','group')} for w in lab]+[{'key':k,'label':v,'group':'price'} for k,v,_,_ in PRICES]
    cs=[{'key':c[3],'name':(fam[c[3]]['name'] if c[3] in fam else M[c[3]]['name']),'kind':M[c[3]]['shop']['cat'],'of':c[4],'words':sorted({w for x in c[4] for w in M[x]['shop']['words']}),'tones':sorted({t for x in c[4] for t in M[x]['shop']['tones']}),'each':[M[x]['shop']['tones'] for x in c[4]]} for c in cards]
    TN=[('gold','Gold'),('silver','Silver'),('rose','Rose gold'),('pearl','Pearl'),('clear','Clear'),('red','Red'),('pink','Pink'),('violet','Violet'),('blue','Blue'),('aqua','Aqua'),('green','Green'),('black','Black')]
    json.dump({'cards':cs,'words':words,'marks':[{'key':k,'say':v,'mark':MREF[k]} for k,v in TN if any(k in c['tones'] for c in cs)]},open(T+'trial/app3/src/shop.json','w'),ensure_ascii=False,separators=(',',':'))
    print(len(out),'pieces',len(cs),'cards',os.path.getsize(T+'trial/app3/src/more.json')//1024,'KB'); print([c['name'] for c in cs[:16]])
def also():
    X=json.load(open(T+'trial/r24/extra.json')); SAY=json.load(open(T+'trial/r24/say.json')); o={}
    for h,v in X.items(): o[h]=[{'src':SHEET[h,f'x{i+1}'] if h in PAGE else STRIP[h][f'x{i+1}'],'ar':1.25,'say':('Another view' if t=='s' else 'On her once more')+(f", in {SAY[f'{h}:{n}']}" if f'{h}:{n}' in SAY else ''),'of':'more'} for i,(t,n) in enumerate(v)]
    o['']=[{'src':SHEET['box'],'ar':1.25,'say':'How it arrives','of':'more'}]; json.dump(o,open(T+'trial/app3/src/also.json','w'),ensure_ascii=False,separators=(',',':')); print('further photographs',sum(map(len,o.values()))-1,'of',len(o)-1,'pieces')
if __name__=='__main__':
    if 'also' in sys.argv: also(); sys.exit()
    what=sys.argv[1:] or ['pictures','data']
    if 'pictures' in what:
        stack(list(MK.values()),'marks.webp',88); K=(len(seq)+N-1)//N; jobs=[('g',i) for i in range(K)]+[('h',i) for i in range(K)]+[('s',h) for h in new]+[('e',h) for h in HER]+[('x',i) for i in range((len(LATER)+3)//4)]
        only=os.environ.get('ONLY'); jobs=[x for x in jobs if not only or x[0] in only]
        with Pool(4) as p: p.map(one,jobs,chunksize=2)
        fs=[f for f in os.listdir(P) if re.match(r'(s-\d+|[gh]-\d+|marks)\.webp$',f)]; print(len(fs),'files',sum(os.path.getsize(P+f) for f in fs)//1048576,'MB')
    if 'data' in what: data()
