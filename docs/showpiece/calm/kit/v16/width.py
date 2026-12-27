"""How wide a piece is, said where its size stands (it was only in the Details). May be run again: what is there already is left."""
import json,re
S={
'baguette-tennis-necklace':'The line is about 6 mm wide.','marquise-layering-set':'The larger stone is about 13 mm.',
'serpentine-whisper-chain':'The chain is about 2 mm, the stone about 10 mm.','serpentine-whisper-chain-silver':'The chain is about 2 mm, the stone about 10 mm.',
'teardrop-lariat':'The beads are 4 mm, each teardrop about 8 mm.',
'baguette-tennis-bracelet':'About 6 mm wide.','baroque-bloom-cuff':'The wire is about 1.5 mm.',
'blush-station-bracelet':'The centre stone is about 14 mm.','bold-nocturne-bracelet':'The links are about 11.7 mm wide.',
'bougainvillea-vine-bracelet':'The flowers are about 7 mm, the one in the centre about 11 mm.',
'clover-chain-bracelet':'The clover is about 9 mm across, the chain about 1.5 mm.','clover-garland-bracelet':'Each clover is about 8.5 mm across.',
'heartbead-bracelet':'The beads are about 6 mm, the heart about 15 mm.','lumiere-solitaire-bracelet':'The stones are about 5 by 3 mm, the one in the centre about 7 mm.',
'open-heart-layered-bracelet':'The hearts are about 9 mm wide, the beads about 4 mm.','pearl-link-bracelet':'The links are about 12 mm long, the pearls about 7 by 5 mm.',
'pearl-reverie-bracelet':'The pearls are about 8.4 mm, the open link about 17 mm.','petite-riviere-bracelet':'About 2 mm wide.',
'riviere-classique-bracelet':'The stones are about 3.5 mm each.','riviere-eternal-bracelet':'The stones are about 3 mm each, the buckle about 12 mm wide.',
'prism-riviere-bracelet':'The stones are about 5 mm each.','triple-coil-wrap-bangle':'About 8 mm wide, 12 mm where the ends overlap.',
'blush-cluster-ring':'The centre stone is about 5 mm.','granule-dome-ring':'The dome is about 16.8 mm long and 15.7 mm wide.','silver-dome-ring':'The dome is about 16.8 mm long and 15.7 mm wide.',
'linked-trio-ring':'One is about 5 mm wide, the other about 2.5 mm.','marquise-molten-bar-ring':'The bar is about 25 mm long, the stone about 11 by 5.5 mm.',
'molten-wave-oval-ring':'It covers about 15 mm of the finger, the stone is about 5 by 7 mm.','rose-verdant-band':'The stones are about 4 mm each.',
'twin-cluster-open-ring':'The largest stone is about 8 mm.','verdant-eternity-band':'The stones are about 5 by 4 mm.',
}
ALSO=[(r'-baguette-bracelet',r'Band: About 5 mm wide','About 5 mm wide.'),(r'-carre-bracelet',r'about 4 mm each','The stones are about 4 mm each.'),
 (r'(aquarelle|sorbet|of-light)',r'about 3 mm each','The stones are about 3 mm each.'),(r'midnight-riviere',r'about 4 mm each','The stones are about 4 mm each.')]
n=0; C={p['handle']:p for p in json.load(open('app3/src/calm.json'))}
for f in('app3/src/calm.json','app3/src/more.json'):
    M=json.load(open(f))
    for p in M:
        r=p.get('real'); d=' ; '.join(p.get('details') or C.get(p['handle'],{}).get('details') or []).replace('\xa0',' ')
        if not r or not r.get('say') or 'mm' in ' '.join(r['say']): continue
        w=S.get(p['handle']) or next((s for h,k,s in ALSO if re.search(h,p['handle']) and re.search(k,d)),None)
        if w:
            nums=[x for x in re.findall(r'[\d.]+',w.rstrip('.'))]; miss=[x for x in nums if x not in re.findall(r'\d+(?:\.\d+)?',d+' '+str(p.get('about')))]
            if miss: print('NOT IN ITS DETAILS',p['handle'],miss,d[:200]); continue
            r['say'].append(re.sub(r'(\d) (mm)','\\1\u00a0\\2',w)); n+=1
        else: print('without:',p['handle'],r['say'],d[:120])
    json.dump(M,open(f,'w'),ensure_ascii=False,separators=(',',':'))
print(n,'said')
