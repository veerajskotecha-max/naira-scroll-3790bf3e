"""python3 q/cardcheck.py <folder of page words>   every measure on the shop's size card against what the page says about this piece"""
import json,glob,os,re,sys
W=sys.argv[1]; R='app3/src/'; M={p['handle']:p for p in json.load(open(R+'more.json'))}; C={p['handle']:p for p in json.load(open(R+'calm.json')) if p.get('handle')}
def mms(s):
    s=s.replace('\xa0',' ').replace('X','x'); s=re.sub(r'(?<=\d)(mm|cm)',r' \1',s); out={}
    for m in re.finditer(r'((?:\d+(?:\.\d+)?)(?:\s*(?:×|x|to|by|and|–|-|\+|or|mm by|mm x|mm ×|cm \+)\s*\d+(?:\.\d+)?)*)\s*(mm|cm)\b',s):
        for x in re.findall(r'\d+(?:\.\d+)?',m.group(1)): out.setdefault(round(float(x)*(10 if m.group(2)=='cm' else 1),2),m.group(0))
    return out
ok=lambda x,b,t=.035: any(abs(x-y)<=max(t*x,.11) for y in b)
bad=0; seen=0
for f in sorted(glob.glob('q/cards/*.json')):
    h=os.path.basename(f)[:-5]; d=json.load(open(f)); t=open(f'{W}/{h}.txt').read()
    if not d: continue
    seen+=1; _,w,hh,L=d; lines=[t_ for t_,_,b in L if b[1]>hh*.14 and not re.search('NAIRA|Measure around|approximate, give|isapprox',t_)]; foot=[t_ for t_,_,b in L if b[1]>hh*.8 and not re.search('NAIRA',t_)]
    card=mms(' ; '.join(foot)); extra=mms(' ; '.join(x for x in lines if x not in foot and not re.search('choker|base|mid|matinee|collar',x) and not re.fullmatch(r'\d{2} ?cm',x)))
    first=t.split('\nDelivery\n')[0]; m=re.search(r'\n(In its real size|Its size)\n(.*?)\nTry it on\n',t,re.S); own=(m.group(2) if m else '')
    own=re.sub(r'Larger wrist.*','',own,flags=re.S)
    page=mms(first+' '+own+' '+json.dumps(M[h].get('details') or [],ensure_ascii=False)+json.dumps(C.get(h,{}).get('details') or [],ensure_ascii=False)+' '+str(M[h].get('about') or '')+' '+t.split('\nLooking after it\n')[0].split('\nWill it ')[-1])
    a=[(x,s) for x,s in card.items() if x>1.01 and not ok(x,page)]; b=[(x,s) for x,s in extra.items() if x>1.01 and not ok(x,page)]
    if a or b: bad+=1; print(h,'| card:',' ; '.join(foot)[:150],'| missing:',[s for _,s in a],[s for _,s in b],'| page:',re.sub(r'\s*\n\s*',' / ',' / '.join(x for x in own.split('\n') if re.search('[a-z]{2}',x) and not x.startswith(('Close to','round the','Check your'))))[:220])
print(seen,'cards compared,',bad,'to look at')
