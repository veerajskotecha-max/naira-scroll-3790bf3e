"""After tiles.py + calm/all.py data: the data stays as it was corrected by hand; only which strip of a picture is shown, its shape and the piece's place in it are taken over."""
import json,re
S='app3/src/'; n=[0]
PIC=re.compile(r'^p/[\w.-]+\.webp(#[\d.,]+)?$'); GEO={'ar','tall','box'}
def go(a,b):
    if isinstance(a,dict) and isinstance(b,dict):
        geo=any(isinstance(v,str) and PIC.match(v) for v in b.values())
        return {k:(go(v,b[k]) if k in b and not(k in GEO and geo) else b[k] if k in b else v) for k,v in a.items()}
    if isinstance(a,list) and isinstance(b,list) and len(a)==len(b): return [go(x,y) for x,y in zip(a,b)]
    if isinstance(a,str) and isinstance(b,str) and PIC.match(a) and PIC.match(b) and a.split('#')[0]==b.split('#')[0]: n[0]+=a!=b; return b
    return a
for f in('more','shop'):
    A=json.load(open(f'q/data13/{f}.json')); B=json.load(open(S+f+'.json'))
    if isinstance(A,list): H={p['handle']:p for p in B}; R=[go(p,H[p['handle']]) for p in A]
    else:
        H={c['handle']:c for c in B['cards']} if 'handle' in B['cards'][0] else None; print('cards by',list(B['cards'][0])[:6]); R={**A,'cards':[go(c,H[c['handle']]) for c in A['cards']] if H else go(A['cards'],B['cards'])}
    json.dump(R,open(S+f+'.json','w'),ensure_ascii=False,separators=(',',':'))
print('pictures moved',n[0])
