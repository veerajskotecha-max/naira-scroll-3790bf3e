#!/usr/bin/env python3
"""Works out rate/result.json from the reviewers' own files. Every score, average and gain is computed here."""
import json, math, sys
S='/tmp/claude-0/s/306294283071/scratchpad/'
NAMES=('conversion','ux','ui','graphic'); V={'before':'Q','after':'R','white':'P'}
r2=lambda x: math.floor(x*10+0.5+1e-9)/10
R={n:json.load(open(f'{S}rate/{n}.json')) for n in NAMES}; T={n:json.load(open(f'{S}rate/{n}-S.json')) for n in NAMES}
score={n:{k:R[n]['scores'][v]['overall'] for k,v in V.items()} for n in NAMES}; pages={n:{k:dict(R[n]['scores'][v]['pages']) for k,v in V.items()} for n in NAMES}
back={v:k for k,v in V.items()}
for n in NAMES:                                  # the corrections each reviewer made after I corrected three facts
    for c in T[n]['changed_scores']:
        k=back[c['version'].strip()]; f=c['field'].replace('scores.','')
        if f=='overall': assert score[n][k]==c['from'],(n,c); score[n][k]=c['to']
        elif f.startswith('pages.'): assert pages[n][k][f[6:]]==c['from'],(n,c); pages[n][k][f[6:]]=c['to']
        print('corrected:',n,k,f,c['from'],'->',c['to'])
    score[n]['tint']=T[n]['S']['overall']; pages[n]['tint']=T[n]['S']['pages']
ST=('before','after','white','tint'); avg=lambda f: r2(sum(f(n) for n in NAMES)/4)
average={k:avg(lambda n:score[n][k]) for k in ST}; print('average',average); print('scores',score)
PG=(('shop_all','Shop All'),('product','Product page'),('bag','Bag'),('menu','Menu'),('home','Home page'))
pg=[{'name':l,'score':{k:avg(lambda n:pages[n][k][p]) for k in ST}} for p,l in PG]; [print(' ',p) for p in pg]
def worth(*pairs):                                # what a set of fixes would add to the average of the four, by the reviewers' own estimates
    return r2(sum(R[n]['to_reach_10'][i]['gain'] for n,i in pairs)/4)
words=json.load(open(S+'rate/words.json')); L=words.pop('lines'); B=words.pop('experts'); F=words.pop('fixes')
fixes=[]
for f in F:
    pairs=[tuple(p) for p in f.pop('from')]
    if pairs:
        for n,i in pairs: assert i<len(R[n]['to_reach_10'])
        f['who']=f"{f['who']} · worth about +{worth(*pairs):.1f}"; f['g']=worth(*pairs)
    fixes.append(f); print('  fix',f.get('g'),f['title'],[R[n]['to_reach_10'][i]['where'][:46] for n,i in pairs])
nums={k:f'{v:.1f}' for k,v in average.items()}; w={k:(v.format(**nums) if isinstance(v,str) else v) for k,v in words['words'].items()}
out={'average':average,'screens':words['screens'],'experts':[{'name':B[n]['name'],'score':score[n],'line':L[n],'better':B[n]['better'],'back':B[n]['back']} for n in NAMES],'pages':pg,'facts':words['facts'],'fixes':[{k:v for k,v in f.items() if k!='g'} for f in fixes],'words':w}
json.dump(out,open(S+'rate/result.json','w'),ensure_ascii=False,indent=1); print('written')
