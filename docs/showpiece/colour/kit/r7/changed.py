"""python3 r7/changed.py <what the link serves now, as saved from list_files> <page-v3.json> <out.json>   which files are new or other than there"""
import json, hashlib, sys
raw=open(sys.argv[1]).read(); i=raw.index('{"version_note"') if '{"version_note"' in raw else raw.index('{')
live,_=json.JSONDecoder().raw_decode(raw[i:])
print({k:v for k,v in live.items() if k not in('files','version_note')})
have={f['path']:f.get('sha256') for f in live['files']}
want=json.load(open(sys.argv[2])); sha=lambda p:hashlib.sha256(open(p,'rb').read()).hexdigest()
out=[w for w in want if have.get(w['as'])!=sha(w['path'])]
import os
size=sum(os.path.getsize(w['path']) for w in out)
print('live',len(have),'| page',len(want),'| to send',len(out),f'{size/1e6:.1f} MB','| new',sum(w['as'] not in have for w in out),'| live and no longer used',len(set(have)-{w['as'] for w in want}))
json.dump([{'as':w['as'],'path':w['path']} for w in out],open(sys.argv[3],'w'),indent=0)
