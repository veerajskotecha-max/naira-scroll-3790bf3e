"""python3 data.py -> more.json: the words, sizes, choices and partners of every piece, from the shop's own catalogue. No supplier, no cost, no open question of the shop's ("to confirm")."""
import json,re,collections
from texts import BLURB,TIP
from sizes import EAR,NECK,ARM,RING
S='S/'
C={p['handle']:p for p in json.load(open(S+'trial/catalogue.json'))}; V={p['handle']:p for p in json.load(open(S+'stones/catalogue.json'))}; O=json.load(open('order.json')); LG=json.load(open('logic.json')); L=LG['of']; CALM={p['handle']:p for p in json.load(open(S+'trial/app3/src/calm.json'))}; ROLE=json.load(open('roles.json')); FAM=json.load(open(S+'families.json'))
NB='\u00a0'; A=f'assured for 3{NB}years'
unit=lambda t: re.sub(r'(\d) ?(mm|cm|g)\b',rf'\1{NB}\2',t)
def neat(t):
    t=t.replace('Supplier states a tolerance of plus or minus 2cm on length','Length can vary by 2 cm'); t=re.sub(r',? as (on the supplier\'s card|labelled by the supplier)|,? provenance not stated by the supplier| ?\(to confirm\)|,? length to confirm','',t)
    t=t.replace('coated coating','coating').replace('Rhodium rhodium','Rhodium').replace('18k','18K').replace(' (choose above)','').replace(' - ',' – ')
    t=re.sub(r'\b[Aa]pproximately\b',lambda m:'About' if m[0][0]=='A' else 'about',t); t=re.sub(r'(\d) ?(?:x|by) ?(?=\d)','\\1 × ',t); t=re.sub(r'(\d)(mm|cm|g)\b','\\1 \\2',t); t=re.sub(r'(\d) (x|by) (\d)','\\1 × \\3',t); t=re.sub(r'\bpave\b','pavé',t); t=re.sub(r'\bPave\b','Pavé',t)
    return unit(re.sub(r'\s+',' ',t).strip())
cap=lambda t:t[:1].upper()+t[1:]
sent=lambda t:re.split(r'(?<=[.!?])\s+(?=[A-Z0-9])',t.strip())
num={**{int(r.split('|')[0]):r.split('|')[1:] for t in(EAR,NECK,ARM,RING) for r in t.strip().split('\n')}}
SAFE='Every Naira piece is made to be skin-\u2060safe for everyday wear.'; PVD='PVD is bonded to the metal in a vacuum, so it is far harder than regular plating, stands up to sweat and keeps its colour much longer.'; DRY=PVD.replace(', stands up to sweat and',' and')
by_name={re.sub(r'[^a-z ]','',p['name'].lower().replace('é','e').replace('è','e')):h for h,p in C.items()}
GOOD={}; OUT=[]
TONE={'Ruby':'red','Emerald':'green','Crystal':'clear','Amethyst':'violet','Royal Blue':'blue','Lavender':'lilac','White':'clear','Pink':'pink','Blue':'blue','Sky Blue':'aqua','Fuchsia':'pink','Violet':'violet','Gold':'gold','Silver':'silver'}
# which photo shows which choice: c/w/h are the page's own three, v<n> a further one
SHOW={'baguette-huggies':{'Ruby':'w','Crystal':'v3','Emerald':'v4','Amethyst':'v5'},'fish-drop-earrings':{'Blue':'w','White':'v4'},'baguette-tennis-necklace':{'Crystal':'w','Ruby':'v2','Emerald':'v3'},'aquarelle-riviere-bracelet':{'Royal Blue':'w','Lavender':'v3','White':'v6','Pink':'v9'},'baguette-tennis-bracelet':{'Ruby':'w','Emerald':'v4','Crystal':'h'},'bougainvillea-vine-bracelet':{'White':'w','Violet':'v3','Fuchsia':'v4'},'clover-garland-bracelet':{'Pink':'w','White':'v4','Sky Blue':None},'baguette-eternity-band':{'Emerald':'w','Ruby':'v1','Amethyst':'v4'}}
def coat(p,o):
    d=' '.join(p.get('details') or []); pl=next((x for x in p['details'] or [] if x.startswith('Plating:')),''); wet=(p.get('care') or '').startswith('Waterproof'); t=pl+' '+d; pvd='PVD' in t
    both=bool(re.search(r'choose above|or rhodium coated',d)); g=bool(re.search(r'18K gold|gold coat|18k gold',t,re.I)); r=bool(re.search(r'rhodium',pl or d,re.I)); rose='rose gold' in t
    if both: m,it='18K gold or rhodium coated','It is 18K gold or rhodium coated by PVD'
    elif g and r: m,it='Gold and rhodium coated','It is gold and rhodium coated by PVD'
    elif rose: m,it='Rose gold coated','It is rose gold coated'+(' by PVD' if pvd else '')
    elif r: m,it='Rhodium coated','It is rhodium coated'+(' by PVD' if pvd else '')
    elif g or 'gold' in d.lower(): m,it=('18K gold coated','It is 18K gold coated by PVD') if re.search('PVD 18K gold',t,re.I) else ('Gold coated','It is gold coated')
    else: m,it='',''; OUT.append((p['handle'],'no coat',pl))
    return m,it,wet,pvd,(g or rose) and not r and not both
def made(p,m):
    d=' '.join(p.get('details') or [])+' '+(p.get('blurb') or ''); w=[]
    if re.search('cubic zirconia|zircon',d,re.I): w.append('Cubic zirconia')
    if re.search('pearl',d,re.I): w.append('freshwater pearl' if re.search('freshwater pearl',d,re.I) and not re.search('not freshwater',d,re.I) else 'shell pearl' if re.search('shell pearl',d,re.I) else 'pearl')
    if re.search('enamel',d,re.I): w.append('enamel')
    return cap(', '.join(w[:2]+([m[0].lower()+m[1:] if not m.startswith('18K') else m] if m else [])))
fam={}
for f in FAM:
    for x in f['members']: fam[x['handle']]=(f['name'],x['colour'])
for i,h in enumerate(O):
    p=C[h]; l=L[h]; place='ear' if i<68 else 'neck' if i<110 else 'hand'; cat=['Earrings','Necklaces','Bracelets','Rings'][(i>67)+(i>109)+(i>183)]; name=p['name']; v=[x['node'] for x in V[h]['variants']['edges']]
    q=dict(handle=h,key=h,name=name,price=p['price'],variantId=p['variantId'],place=place); was=p.get('compareAtPrice')
    if was and was>p['price']: q['was']=was
    if p.get('availableForSale') is False: q['out']=True
    elif l['pre']: q['pre']=True
    b=[neat(x) for x in sent(p.get('blurb') or '')]; b=[x for x in b if not re.search('supplier|size guide|choose above',x,re.I)]
    q['blurb']=BLURB.get(i) or b[0]; ab=b if i in BLURB else b[1:]
    if i==190: q['blurb']='A halo around a cushion cut stone, open at the back.'; ab=b[1:]
    if i==55: ab=[x[x.index('gold coated huggies'):].capitalize() if 'gold coated huggies' in x else x for x in b]
    if ab: q['about']=' '.join(ab)
    t=TIP.get(i,p.get('stylingTip')); 
    if t: q['tip']=neat(t)
    m,it,wet,pvd,gold=coat(p,h); q['made']=made(p,m); q['metal']=((f'Waterproof, {"gold" if m=="18K gold coated" else m[0].lower()+m[1:] if m[:2]!="18" else m} coated'.replace(' coated coated',' coated')) if wet else m)+f', {A}'
    care=[neat(x) for x in sent(p.get('care') or 'Keep it dry and away from perfume and harsh chemicals.')]
    q['stays']={'ask':'Will it stay gold?' if gold else 'Will it keep its colour?','say':['It is waterproof and made not to tarnish.' if wet else f'{it} and made to resist tarnish.','The plating is assured for 3 years.'],'more':([[PVD if wet else DRY]] if pvd else [])+[(['Daily wear and water are fine.','Keep it away from perfume and harsh chemicals.'] if wet else care[:1] if len(care[0])>45 else care[:2])+[SAFE]]}
    d=[]
    for x in p.get('details') or []:
        if x.startswith(('PVD vs plating','Pearl source: Not')): continue
        x=neat(x); a,_,c=x.partition(': ')
        if c in('','None'): continue
        d.append(f'{a}: {cap(c)}')
    q['details']=d+(['Care: '+' '.join(care)] if p.get('care') else [])
    n=num.get(i)
    if place=='ear' and n: q['measure']=q['size']=unit(n[0]); q['real']={'say':[unit(x) for x in sent(n[1])]}; q['how']=n[2]
    if place=='neck' and n:
        a,_,ext=n[0].partition('+'); say=[]
        if a: a=a.strip(); say=[f'About {a} cm long.' if any('to confirm' in x and x.startswith('Length') for x in C[h]['details']) else f'{a} cm long'+(f', with {ext.strip()} cm more on the extender.' if ext else '.')]; q['long']=[float(a),float(ext or 0)]
        q['real']={'say':[unit(x) for x in say+sent(n[1])]}; q['measure']=q['size']=unit((f'{a} to {float(a)+float(ext):g} cm long' if ext else f'{a} cm long') if a else {70:'slides to your length',72:'pendant and earrings',73:'pendant 15 mm tall',75:'pendant 17 mm long',84:'pendant 16 mm long',87:'the strand 5 mm wide',91:'the length adjusts',97:'pendant 12 mm long',102:'front 6.5 cm long',107:'pendant 8.5 mm across'}[i])
    if i in(86,92): q['measure']=q['size']=unit('40 and 45 cm'); q['long']=[40.,0]
    if cat=='Bracelets' and (n or i in(159,166,180)):
        n=n or {159:['18','','',''],166:['17','','',''],180:['','','','']}[i]; a,w,s,how=(n+['','','',''])[:4]; say=[]
        if a:
            base=re.split(r' \+ | to ',a)[0]; more=' + ' in a; rng=' to ' in a; q['measure']=unit(f'{a.replace(" + "," cm, extends ")} cm' if more else f'{a} cm long'); say=[f'{a} cm long'+(f', about {5.6 if a=="17.5" else 5.4} cm across when closed.' if a in('17','17.5') and w else '.') if not(more or rng) else f'{base} cm long, with {a.split(" + ")[1]} cm more on the extender.' if more else f'It adjusts from {a} cm.']
            if a in('17','17.5') and w: how='W5.6' if a=='17.5' else 'W5.4'
        if w: q['size']=q['fits']=unit(f'Fits {w} cm wrists'); say.append(f'Made for wrists of {w.replace("–"," to ")} cm.')
        if w in('15–16','14.5–15.5'): q['check']={'size':'15 to 16 cm','less':'They overlap','just':'They meet, or miss by up to 1 cm','more':'They miss by more'} if w=='15–16' else {'size':'14.5 to 15.5 cm','less':'They overlap by more than half a cm','just':'They meet, give or take half a cm','more':'They miss by more'}
        if s: say+=sent(s)
        if say: q['real']={'say':[unit(x) for x in say]}
        q.setdefault('measure',unit({117:'6 × 5.5 cm inside',133:'open cuff, 30 g',137:'6 cm inside',143:'marquise stones, 7 mm',144:'14 mm across',150:'62 mm inside',155:'5.8 mm wide',157:'6.5 cm across inside',158:'6 cm inside',161:'a line 2 mm wide',175:'19 mm wide',177:'4 mm wide',179:'6 cm across inside',180:'an open cuff'}.get(i,'')))
        q.setdefault('size',q['measure'])
        if how: q['how']=how
    if cat=='Rings' and n:
        k,s=n; say=[]
        if k=='5-9': q['measure']=q['size']='adjusts, US 5 to 9'; say=['Open at the back: it adjusts from US 5 to US 9.']
        elif k in('6+','6'):
            q['measure']='US 6 (Indian 12)'; q['size']='US 6, Indian 12'; q['sized']=True; say=['It is a US 6 (Indian 12), 16.5 mm across inside.']; q['also']='US 5 and US 7 are pre-orders, delivered in 45 days.'
        elif k=='open': q['measure']=q['size']='two open bands'
        elif k=='6-8': q['measure']=q['size']='adjusts, US 6 to 8'; say=['It adjusts from US 6 to US 8.']
        else: q['measure']='choose your size'; q['size']='US size to choose'
        say+=sent(s) if s else []; q['real']={'say':[unit(x) for x in say]} if say else None
        if not q['real']: q.pop('real')
    # what can be chosen
    opt=[x for x in V[h]['options'] if x['values']!=['Default Title']]
    if len(v)>1:
        q['choice']=[]; ok={tuple(o['value'] for o in x['selectedOptions']) for x in v if x['availableForSale']}
        for a,x in enumerate(opt):
            vals=x['values'] if x['name']!='Size' else [y for y in ('5','6','7','8','9') if y in x['values']]; nm={'Stone':'Colour','Finish':'Metal'}.get(x['name'],x['name']); of=[]
            for y in vals:
                e={'say':y if nm!='Size' else f'US {y}'}
                if nm!='Size': e['tone']=TONE[y]; e['show']=SHOW.get(h,{}).get(y,('w' if (y=='Silver')==(h=='north-star-bangle') else next((r for r in ROLE[h] if r[0]=='v'),None)) if nm=='Metal' else None)
                if not any(t[a]==y for t in ok): e['out']=True
                of.append(e)
            q['choice'].append({'name':nm,'of':of})
        q['ok']=[' / '.join(('US '+y if opt[a]['name']=='Size' else y) for a,y in enumerate(t)) for t in sorted(ok)]
    if any(x.startswith('Sold as: One pair') for x in p.get('details') or []): q['pair']=True
    if h in fam and fam[h][0]!='Baguette Bracelet': q['family']=fam[h][0]; q['colour']=fam[h][1]
    # the piece its own tip names goes with it first
    w={a:list(x) for a,x in l['with'].items()}
    if t:
        tt=re.sub(r'[^a-z ]','',t.lower().replace('é','e').replace('è','e'))
        for nn,hh in by_name.items():
            if nn in tt and hh!=h and C[hh].get('availableForSale') is not False: pl='ear' if hh in O[:68] else 'neck' if hh in O[68:110] else 'hand'; w[pl]=[hh]+[y for y in w[pl] if y!=hh]
    q['with']={a:x[:9] for a,x in w.items() if a!=place}; q['like']=l['like']
    q['shop']={'cat':cat,'tones':l['tones'],'words':l['words'],'sold':l['sold'][1]*2+l['sold'][0]}
    GOOD[h]=q
bad=re.compile(r'supplier|to confirm|not stated|labelled|coated coat|undefined|\bNone\b|  |Approx',re.I)
for h,q in GOOD.items():
    j=json.dumps(q,ensure_ascii=False)
    for m in bad.finditer(j): print('BAD',h,j[max(0,m.start()-60):m.end()+40])
    if not q.get('measure'): print('no measure',h)
print(OUT)
json.dump(GOOD,open('more.json','w'),ensure_ascii=False); print(len(GOOD))
if __name__=='__main__':
    for i,h in enumerate(O):
        q=GOOD[h]; print(i,h,'|',q['metal'].replace(A,'A3'),',',q.get('measure'),'|',q['made'],'|',q['blurb'][:90],'|',q.get('tip'))
