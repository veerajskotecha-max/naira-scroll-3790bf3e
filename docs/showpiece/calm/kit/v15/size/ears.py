"""Every earring on her as long as the shop states: PYTHONPATH=py python3 r23/ears.py write. Reads e1/lobes.json and set/ears.json, so it may run again after w1/sheets.py."""
import re,json,sys
s=open('e1/pack.py').read(); i=s.index('CM=dict'); N=re.findall(r"\('([a-z0-9-]+)',\d+,-?1,",s[:i]); g={'E':N}; exec(s[i:s.index('\n',i)],g); CM=g['CM']; CUFF={'crystal-pear-ear-cuff','emerald-square-ear-cuff','molten-wave-ear-cuff'}
L=json.load(open('e1/lobes.json')); T=json.load(open('app3/src/tryon.json')); C=json.load(open('app3/src/calm.json'))
s=open('calm/data.py').read(); i=s.index('LIVE={'); exec(s[i:s.index('\n',i)],g); LIVE=g['LIVE']; E=json.load(open('set/ears.json')); out=[]
MORE={'facet-dome-drops':1.08,'pave-open-heart-studs':1.15,'baguette-arc-hoops':1.18}    # smaller on her than the shop states
for h,l in L.items():
    now=max(l['w'],l['w']*l['ar'])-1.4; said=CM.get(h); f=1 if not said else min(1,said/now); n=dict(l)     # one that is smaller in the photo hangs turned away: it stays
    if f<.97:
        if h in CUFF: n['at']=[round(.5+(v-.5)/f,4) for v in l['at']]
        else: n['low']=round(l['low']*f,2)
        n['high']=round(l['high']*f,2) if h not in CUFF else round(l['high']-(now-now*f)/2,2); n['w']=round(l['w']*f,3)
    if h in MORE: n.update({k:round(l[k]*MORE[h],3) for k in ('w','low','high')})
    out.append((round(1/f,2),h,round(now,2),said)); T[h]['lobe']={**T[h]['lobe'],**n}
for p in C:
    h=p['handle']; l=(p.get('her') or {}).get('lobe')
    if l and p['key'] in LIVE: e=E[p['key']]; f=LIVE[p['key']]; l.update(low=round(e['low'],2),high=round(e['high'],2),w=round(e['w'],3)) if 'w' in e else None; out.append((f,h,'was live','w' in e)); assert h not in T or 'lobe' not in T[h],h
for o in sorted(out,key=lambda o:-o[0]): print(*o)
if 'write' in sys.argv: json.dump(T,open('app3/src/tryon.json','w'),separators=(',',':')); json.dump(C,open('app3/src/calm.json','w'),ensure_ascii=False,separators=(',',':'))
