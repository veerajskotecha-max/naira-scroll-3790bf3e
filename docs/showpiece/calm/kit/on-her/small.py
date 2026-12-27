"""Last touches to the words of the data; may be run again at any time."""
import json
T=json.load(open('app3/src/tryon.json'))
E={'A hoop of 20\u00a0mm.':'Each hoop is 20\u00a0mm across.','A hoop of 25\u00a0mm.':'Each hoop is 25\u00a0mm across.','A hoop of 15\u00a0mm, its row of stones 4.4\u00a0mm wide.':'Each hoop is 15\u00a0mm across, its row of stones 4.4\u00a0mm wide.'}
for f in('app3/src/more.json','app3/src/calm.json'):
    L=json.load(open(f)); n=0
    for p in L:
        n+=p.pop('quote',None) is not None
        if p.get('real'): s=p['real']['say']; p['real']['say']=[E.get(x,x) for x in s]; n+=s!=p['real']['say']
    for p in L:      # her arm, ear or neck that the try-on draws anew
        for k in(T.get(p['handle']) or {}):
            if p.get('her'): p['her'].pop(k,None)
    for p in L:      # the bracelet a little further away, so that one sees it bend
        j=p.get('jewel')
        if j and j.get('gaps'): j['stand'].update(w=[1.34,1.48],k=1.3,mid=.6)
    json.dump(L,open(f,'w'),ensure_ascii=False,separators=(',',':')); print(f,n)
