#!/bin/bash
# after pictures in all/w changed: bash r22/chain.sh <handles…>   tiles, strips, data (only picture places), placement, sizes, build into dist-23
set -e; cd S/trial; export PYTHONPATH=S/trial/py
(cd ../all && N=4 python3 tiles.py "$@" | tail -1); python3 calm/all.py pictures | tail -1
cp app3/src/{more,shop}.json q/data13/; python3 calm/all.py data > q/data13.log 2>&1; cp app3/src/more.json q/data13/fresh-more.json; python3 r22/refs.py
python3 calm/all.py also
python3 - "$@" <<'P'
import json,sys
f='app3/src/more.json'; L=json.load(open(f)); F={p['handle']:p for p in json.load(open('q/data13/fresh-more.json'))}
for p in L:
    j=p.get('jewel'); g=F[p['handle']].get('jewel')
    if j and g and (j['stand']!=g['stand'] or j['ar']!=g['ar']): print('placed anew',p['handle']); j['stand']=g['stand']; j['ar']=g['ar']; j['src']=g['src']; j.pop('whole',None); j.update({'whole':True} if g.get('whole') else {})
    if j: j.pop('fit',None); j.pop('soft',None)
json.dump(L,open(f,'w'),ensure_ascii=False,separators=(',',':'))
f='app3/src/calm.json'; L=json.load(open(f))
for p in L:
    j=p.get('jewel')
    if j: j.pop('fit',None); j.pop('soft',None)
json.dump(L,open(f,'w'),ensure_ascii=False,separators=(',',':'))
P
python3 r21/small.py > /dev/null; bash build3.sh ../dist-23 | tail -1; AT=4823 node r21/room.cjs 390 780 q/room.json; python3 r21/fit.py write > q/fit13.log; python3 r21/small.py > /dev/null; bash build3.sh ../dist-23 | tail -1
