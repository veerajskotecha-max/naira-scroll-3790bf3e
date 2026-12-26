import re
"""app2's data -> what the calm page needs, and only the pictures it shows.  python3 calm/data.py"""
import json, os, shutil
D=json.load(open('app2/src/colour.json')); out=[]
KEEP='handle key name price was variantId place size made fits check real pins room blurb about details care coat with family colour link links slim wide whole'.split()
# How each close-up stands on the first screen. w: how wide its photo is at least and at most, in widths of the page; k: its width in heights of the free room;
# ax/x: this point across the photo stands at this point across the page; mid: this height of the photo (in its widths) stands in the middle of the room.
B=dict(w=[1.46,1.86],k=1.62,ax=0,x=-.02,mid=.595)
S={'baguette':B,
 'bold-dome-huggies':dict(w=[.9,1.26],k=1.02,ax=.494,x=.5,mid=.50),
 'petite-bow-studs':dict(w=[.8,1.02],k=1.13,ax=.511,x=.5,mid=.475),
 'prism-pear-drop-hoops':dict(w=[.8,1.34],k=.99,ax=.52,x=.5,mid=.488),
 'monochrome-enamel-hoops':dict(w=[.9,1.4],k=1.24,ax=.516,x=.5,mid=.492),
 'bold-nocturne-drops':dict(w=[.9,1.28],k=1.8,ax=.489,x=.5,mid=.585),
 'heart-solitaire-huggies':dict(w=[.9,1.3],k=1.5,ax=.493,x=.5,mid=.5),
 'emerald-deco-hoops':dict(w=[1.02,1.2],k=1.3,ax=.462,x=.5,mid=.27),
 'pearl-legacy-necklace':dict(w=[.93,1.3],k=1.04,ax=.45,x=.49,mid=.487),
 'two-tone-heart-snake-chain':dict(w=[1.3,1.6],k=1.7,ax=.5,x=.5,mid=.635),
 'molten-panel-bracelet':dict(w=[1.1,1.42],k=1.15,ax=.124,x=.07,mid=.46),
 'lilac-papillon-ring':dict(w=[.8,1.1],k=1.2,ax=.503,x=.5,mid=.525),
 'emerald-carre-bracelet':dict(w=[1.2,1.6],k=1.06,ax=0,x=-.015,mid=.41),
 'kiss-knot-bangle':dict(w=[1.2,1.46],k=1.5,ax=.52,x=.5,mid=.545)}
# What it is coated with, as short as can be: stands before the size on the first screen.
M={'baguette':'Gold coated','bold-dome-huggies':'18K gold coated','petite-bow-studs':'Clear cubic zirconia','prism-pear-drop-hoops':'18K gold coated','monochrome-enamel-hoops':'Gold coated','bold-nocturne-drops':'18K gold coated steel','heart-solitaire-huggies':'Gold coated steel','emerald-deco-hoops':'Rhodium coated','pearl-legacy-necklace':'Shell pearls, 18K gold coated','two-tone-heart-snake-chain':'Rhodium and gold coated','molten-panel-bracelet':'18K gold coated','lilac-papillon-ring':'18K gold coated','emerald-carre-bracelet':'18K gold coated','kiss-knot-bangle':'18K gold coated steel'}
# Its size in one or two sentences, under the ruler.
R={'baguette':'17.5 cm long, about 5.6 cm across when closed. Made for wrists of 15 to 16 cm.','bold-dome-huggies':'16 mm across. A full rounded dome that sits close to the lobe.','petite-bow-studs':'14 mm wide. Two loops and a centre knot, on a post.','prism-pear-drop-hoops':'21 mm long. It falls just below the lobe.','monochrome-enamel-hoops':'20 mm tall and about 7 mm wide, on a post.','bold-nocturne-drops':'23 mm long. About 11.8 g for the pair.','heart-solitaire-huggies':'The hoop is 15 mm, the heart below it about 6.5 mm.','emerald-deco-hoops':'22 mm across. Stones all the way round the front, on a post.','pearl-legacy-necklace':'42 cm long, so it does not fit your phone. Pearls of about 9 to 11 mm.','two-tone-heart-snake-chain':'42 cm long, so it does not fit your phone. Eleven hearts, each about 8.5 mm.','molten-panel-bracelet':'10 mm wide. A rigid band that holds its round shape.','lilac-papillon-ring':'The lilac butterfly is about 18 mm across, the outline behind it about 24 mm.','emerald-carre-bracelet':'17 cm long, about 5.4 cm across when closed. Made for wrists of 14.5 to 15.5 cm.','kiss-knot-bangle':'5 mm thick. A flexible coil, so it slips over the hand.'}
use=set()
def need(f,name=None):
    f=f.replace('p/',''); use.add(f); return 'p/'+f
for p in D:
    q={k:p[k] for k in KEEP if p.get(k) is not None}; k=p['key']; h=p['her']; page='jewel' in p
    q['whole']={**p['whole'],'src':need(p['whole']['src']),'thumb':f'p/{k}-thumb.webp'}
    q['her']={'on':f'p/{k}-on.webp','ar':h['ar'],'fx':h['fx'],'fy':h['fy'],**({'near':f'p/{k}-near.webp'} if page else {}),**({'lobe':{**h['lobe'],'src':need(h['lobe']['src'])}} if 'lobe' in h else {}),**({'bust':h['bust']} if 'bust' in h else {}),**({'arm':{**h['arm'],'src':need(h['arm']['src'])}} if 'arm' in h else {})}
    if page:
        j=p['jewel']; q['jewel']={'src':need(j['src']),'ar':j['ar'],'stand':S[p.get('family') or p['handle']],**({'gaps':j['gaps']} if j.get('gaps') else {})}
        if k=='emerald-deco-hoops': q['jewel'].update(src='p/emerald-deco-hoops-pair.webp',ar=.6211)
        if any('one pair' in d.lower() or 'the pair' in d.lower() for d in p['details']): q['pair']=True
        q['metal']='Silver tone, rhodium coated' if k=='silver' else M[p.get('family') or p['handle']]
        assert q['metal'].split(', ')[-1].lower() in p['made'].lower(),(k,p['made'])
        q['real']={'cm':p['real']['cm'],'say':re.split(r'(?<=\.) (?=[A-Z])',R[p.get('family') or p['handle']])}
        if p.get('link'): need(p['link'])
        q['photos']=[{'src':q['jewel']['src'],'ar':q['jewel']['ar'],'say':f"{p['name']}, close up",'of':'close'},{'src':q['her']['on'],'ar':h['ar'],'say':f"{p['name']}, worn",'of':'worn'},{'src':q['whole']['src'],'ar':p['whole']['ar'],'say':f"{p['name']}, the whole piece",'of':'whole'}]
        q['details']=[d for d in p['details'] if not d.startswith('PVD vs')]
        # one way to write a measure, and every line begins with a capital
        neat=lambda t: re.sub(r'(\d) ?x ?(\d)',r'\1 × \2',re.sub(r'(\d)(mm|cm|g)\b',r'\1 \2',t)).replace(' mm x ',' mm × ').replace(", as on the supplier's card",'')
        q['details']=[(lambda k,v: f'{k}: {v[:1].upper()}{v[1:]}')(*neat(d).split(': ',1)) if ': ' in d else neat(d) for d in q['details']]
        q['about']=neat(q['about'])
        if q['fits'].startswith('US 6'): q['fits']='US 6 (Indian 12), in stock'
        if any(d.startswith('PVD vs') for d in p['details']): q['pvd']=next(d for d in p['details'] if d.startswith('PVD vs')).split(': ',1)[1]
        q['blurb']={'pearl-legacy-necklace':'No two pearls alike.','bold-nocturne-drops':'One link plain, one set with stones.','silver':'Clear light, cut in steps.'}.get(k,q['blurb'])
        # her ear is half under her hair in this photo: the small gold huggies sit there best, the wide pearl studs come later in the row
        if k=='pearl-legacy-necklace': e=q['with']['ear']; q['with']={**q['with'],'ear':e[1:4]+e[:1]+e[4:]}
    else: [q.pop(x,None) for x in ('blurb','about','details','care','coat','pins','room','real','with')]
    out.append(q)
json.dump(out,open('app3/src/calm.json','w'),ensure_ascii=False,separators=(',',':'))
for f in sorted(use):
    if not os.path.exists('app3/public/p/'+f) or os.path.getmtime('app3/public/p/'+f)<os.path.getmtime('app2/public/p/'+f): shutil.copy2('app2/public/p/'+f,'app3/public/p/'+f)
F=os.listdir('app3/public/p'); print(len(out),'pieces',len(F),'pictures',sum(os.path.getsize('app3/public/p/'+f) for f in F)//1024,'KB; json',os.path.getsize('app3/src/calm.json')//1024,'KB')
