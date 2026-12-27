"""python3 calm/words.py   the last words on app3/src/calm.json, after data.py: the small line on the first screen, what stands under her photograph,
whether it stays gold, and two labels on the ruler. Nothing here is new: the shop's own care and plating texts, its measures, and a part of one of its real reviews."""
import json, re
F='app3/src/calm.json'; D=json.load(open(F)); R=json.load(open('app3/src/reviews.json'))
# What a customer wrote about this very piece.
r=next(r for r in R if r['on']=='Baguette bracelet and two pairs of hoops'); PART='The gold tone is warm and rich, the braided hoops are far lighter than they look, and nothing has dulled after weeks of wear.'; assert r['text'].endswith(' '+PART) # (never cut inside a sentence)
QUOTE={'text':PART,'on':r['on'],'when':r['when']}
# How to wear it: the shop's own styling lines, without those that speak against wearing it with another piece.
TIP={'navy':'Wear it with white or denim, where the navy reads almost black until it catches the light.','rouge':'Wear it against black or cream, as the one strong note of colour.','pink':'Pair it with ivory, blush or grey for a quiet line of colour.',
 'amethyst':'Stack it with a clear line bracelet, so the purple sits beside a row of light.','noir':'Stack it beside a clear line bracelet, for black against light.','crystal':'Wear it every day, alone or stacked with a colour beside it.',
 'silver':'Wear it with a watch or rhodium coated rings, where the cool metal keeps the stones bright.','bold-dome-huggies':'Wear them with your hair tucked back, or with a small stud in a second piercing.','petite-bow-studs':'Pair them with a ribbon in your hair or a soft knit, for a gentle look.',
 'prism-pear-drop-hoops':'Wear them with the Prism Pear Drop Necklace, hair tucked back.','monochrome-enamel-hoops':'Wear them with a crisp white shirt, or all in black.','heart-solitaire-huggies':'For every day, or with a stud in a second piercing.','emerald-deco-hoops':'Let them be the statement, with your hair up.',
 'pearl-legacy-necklace':'Wear it with an open neckline, and let the toggle sit dead centre.','two-tone-heart-snake-chain':'The one necklace that goes with gold and rhodium coated rings at once.','molten-panel-bracelet':'Wear it on the wrist bone, or beside a fine chain bracelet for contrast.',
 'lilac-papillon-ring':'Wear it on the middle finger, as the one statement piece.','emerald-carre-bracelet':'Pair it with a clear line bracelet, so the green sits between two rows of light.','kiss-knot-bangle':'Wear it with the knot on top of the wrist.'}
# What stands before the measure on the first screen; what is coated, and how it is said to stay.
A='assured for 3\u00a0years' # (never broken before the word)
COAT={'baguette':(f'Gold coated, {A}','It is gold coated'),'silver':(f'Rhodium coated, {A}','It is rhodium coated'),
 'bold-dome-huggies':(f'18K gold coated, {A}','It is 18K gold coated by PVD'),'petite-bow-studs':(f'Plating {A}','Its PVD coating is'),
 'prism-pear-drop-hoops':(f'18K gold coated, {A}','It is 18K gold coated by PVD'),'monochrome-enamel-hoops':(f'Gold coated, {A}','It is gold coated'),
 'bold-nocturne-drops':(f'Waterproof, gold coated, {A}','It is waterproof'),'heart-solitaire-huggies':(f'Gold coated steel, {A}','It is gold coated'),
 'emerald-deco-hoops':(f'Rhodium coated, {A}','It is rhodium coated by PVD'),'pearl-legacy-necklace':(f'Shell pearls, plating {A}','Its beads and clasp are 18K gold coated by PVD'),
 'two-tone-heart-snake-chain':(f'Two-tone plating, {A}','It is rhodium and gold coated'),'molten-panel-bracelet':(f'18K gold coated, {A}','It is 18K gold coated by PVD'),
 'lilac-papillon-ring':(f'18K gold coated, {A}','It is 18K gold coated by PVD'),'emerald-carre-bracelet':(f'Gold coated, {A}','It is 18K gold coated by PVD'),
 'kiss-knot-bangle':(f'Waterproof, gold coated, {A}','It is waterproof')}
# Labels on the ruler that are too long beside a piece in the middle of the page: in fewer words, or nearer to it.
PINS={'On a post, sold as a pair':{'say':'On a post','by':12},'Plain polished huggie, about 8.5 mm':{'say':'Polished huggie, about 8.5 mm'},'Gold coated, polished inside':{'say':'Polished inside'},'Slim polished huggie, hinged snap':{'say':'Slim huggie, hinged snap'},'Heart cut cubic zirconia in a closed bezel':{'say':'Cubic zirconia, closed bezel'},'Larger link, pavé set':{'say':'Pavé set'},
 'Clear baguettes, in pairs':{'say':'Clear baguettes','by':42},'Rhodium coated, on a post':{'say':'Rhodium coated'},'Oval plates in staggered rows':{'at':[.5,.012],'go':'up','by':22,'to':'mid'},'Rigid, it does not flex':{'say':'Rigid'},'A second outline in clear stones':{'say':'Outline in clear stones'}}
GOLD={'bold-dome-huggies':34,'molten-panel-bracelet':54} # how far the line to "18K gold, PVD coated" goes
unit=lambda t: re.sub(r'(\d) (mm|cm|g)\b','\\1\u00a0\\2',t) # (a number and its unit stay together)
MEASURE={'bold-nocturne-drops':'23 mm long','two-tone-heart-snake-chain':'42 cm long','lilac-papillon-ring':'US 6 (Indian 12)','kiss-knot-bangle':'flexible'}
SAFE='Every Naira piece is made to be skin-\u2060safe for everyday wear.' # (never broken at its hyphen)
PVD='The colour is bonded on in a vacuum (PVD), so it is far harder than regular plating, stands up to sweat and keeps its colour much longer.'
DRY=PVD.replace(', stands up to sweat and',' and') # (where the shop says to keep it dry, sweat is not praised one line above)
RING={'lilac-papillon-ring':'It is a US 6 (Indian 12), 16.5 mm across inside.'} # (the shop's own ring guide: 1.65 cm across is US 6)
for p in D:
    p.pop('sized',None)
    if p.get('size','').startswith('US '): p['sized']=True
    if not p.get('jewel'): continue
    k=p.get('family') or p['handle']; [p.pop(x,None) for x in('quote','stays','measure','tip','also')]
    if k=='baguette' and p['key']!='silver': p['quote']=QUOTE # (it speaks of a gold tone)
    if p['key'] in TIP: p['tip']=TIP[p['key']]
    p['metal'],it=COAT['silver' if p['key']=='silver' else k]
    if k in MEASURE: p['measure']=MEASURE[k]
    made=p['made'].lower(); wet='waterproof' in it
    assert wet==p['care'].startswith('Waterproof and tarnish free') and ('PVD' in it or wet)==bool(p.get('pvd')),k
    made_to='and made not to tarnish' if wet else 'made to resist tarnish' if it.endswith(' coating is') else 'and made to resist tarnish'
    p['stays']={'ask':'Will it stay gold?' if 'gold coated' in made and 'rhodium' not in made else 'Will it keep its colour?','photo':f"p/{p['key']}-metal.webp",'say':[f'{it} {made_to}.','The plating is assured for 3 years.'],
      'more':([[PVD if wet else DRY]] if p.get('pvd') else [])+[(['Daily wear and water are fine.','Keep it away from perfume and harsh chemicals.'] if wet else [re.split(r'(?<=\.) ',p['care'])[0]])+[SAFE]]}
    assert not p.get('pvd') or ('bonded to the metal in a vacuum' in p['pvd'] and 'stands up to sweat and keeps its colour much longer' in p['pvd'])
    # all there is to say about care is to be looked up under its details
    p['details']=[d for d in p['details'] if not d.startswith('Care: ')]+['Care: '+p.pop('care')]; p.pop('pvd',None); p.pop('coat',None)
    for pin in p.get('pins',[]):
        if pin['say'].endswith('a claw at every corner'): pin.update(at=[.165,.135],by=75)
        pin.update(PINS.get(pin['say'],{}))
        if pin['say']=='18K gold, PVD coated': pin['by']=GOLD[k]
        pin['say']=unit(pin['say'])
    if k in RING and RING[k] not in p['real']['say']: p['real']['say'].append(RING[k])
    if k in RING: p['also']='US 5 and US 7 are pre-orders, delivered in 45 days.' # (as on every ring of the shop that does not adjust)
    p['real']['say']=[unit(t) for t in p['real']['say']]
    if k=='molten-panel-bracelet': p['room']=30
    if k=='bold-dome-huggies': p['pins']=[x for x in p['pins'] if x['say']!='Plain, no stones']
json.dump(D,open(F,'w'),ensure_ascii=False,separators=(',',':'))
if __name__=='__main__':
    for p in D:
        if p.get('jewel') and p.get('key') not in('rouge','pink','amethyst','noir','crystal'): print(p['key'],'|',p['metal']+',',p.get('measure') or p['fits'],'|',p['blurb'],p.get('tip'),'|',p['stays']['ask'],p['stays']['say'],'|',p['stays']['more'])
