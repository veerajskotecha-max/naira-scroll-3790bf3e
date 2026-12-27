# The shop's size card calls this bracelet 18 cm long and made for wrists up to 19 cm, which cannot both be: only its length is said. Run after the data is made (r22/chain.sh).
import json
F='app3/src/more.json'; L=json.load(open(F)); N='\u00a0'
for p in L:
    if p['handle']!='prism-riviere-bracelet': continue
    p.update(size=f'18{N}cm long',measure=f'18{N}cm long'); p.pop('fits',None)
    p['real']['say']=[f'18{N}cm long.','Your wrist should measure a little less than that.']
    p['about']=p['about'].replace(f'This 15–19{N}cm adjustable bracelet',f'This 18{N}cm bracelet')
    p['details']=[f'Length: 18{N}cm' if d.startswith('Length:') else d for d in p['details'] if not d.startswith('Fit:')]
    assert '19' not in json.dumps([p['about'],p['details'],p['real'],p['size']],ensure_ascii=False).replace('2019',''),p['about']
json.dump(L,open(F,'w'),ensure_ascii=False,separators=(',',':'))
