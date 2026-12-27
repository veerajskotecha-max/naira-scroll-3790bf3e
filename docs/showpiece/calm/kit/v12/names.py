"""python3 r21/map.py <build> <list of what is on the link> <plan.json>: inside the page, under which name, in which script (512 files are the most one version holds)"""
import re,json,os,glob,sys,hashlib
D,live,out=sys.argv[1:4]; D+='/'
raw=open(live).read(); V,_=json.JSONDecoder().raw_decode(raw[raw.index('{'):]); P={f['path'][2:]:f['sha256'] for f in V['files'] if f['path'].startswith('p/')}; G=sorted(f['path'] for f in V['files'] if f['path'].startswith('g/'))
t=open(D+'index.html').read()+''.join(open(f,encoding='utf8').read() for f in glob.glob(D+'**/*.js',recursive=True)+glob.glob(D+'**/*.css',recursive=True))
used=set(re.findall(r'\bp/([a-z0-9-]+\.(?:webp|mp4))',t)); film=sorted(x for x in used if x.endswith('mp4')); W=sorted(x for x in used if x.endswith('webp')); sz=lambda x:os.path.getsize(D+'p/'+x)
inl=sorted(W,key=lambda x:sz(x)*t.count('p/'+x))[:max(0,len(W)-len(P))]; W=[x for x in W if x not in inl]
sha={x:hashlib.sha256(open(D+'p/'+x,'rb').read()).hexdigest() for x in W}; by={}
for n,s in P.items(): by.setdefault(s,[]).append(n)
name={}; free=set(P)
for x in W:      # what is there already keeps its place
    c=[n for n in by.get(sha[x],[]) if n in free]
    if c: name[x]=x if x in c else c[0]; free.discard(name[x])
same=len(name)
for x in W:
    if x not in name and x in free: name[x]=x; free.discard(x)
for x,n in zip([x for x in W if x not in name],sorted(free)): name[x]=n; free.discard(n)
assert len(set(name.values()))==len(W)
json.dump(dict(inline=inl,name=name,film=dict(zip(film,G))),open(out,'w'),indent=0)
print(len(used),'used |',len(P),'names |',len(inl),'inside the page',sum(map(sz,inl))//1024,'KB |',same,'already there |',len(W)-same,'to send |',len(free),'free |',len(film),'films')
