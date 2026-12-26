"""python3 r18/map.py: which unused name on the link each new picture goes out under (512 files are the most one version may hold)"""
import re,json,os,glob
raw=open('r18/live-v8.txt').read(); live,_=json.JSONDecoder().raw_decode(raw[raw.index('{'):]); have=[f['path'][2:] for f in live['files'] if f['path'].startswith('p/') and f['path'].endswith('.webp')]
t=open('dist-all/index.html').read()+''.join(open(f,encoding='utf8').read() for f in glob.glob('dist-all/**/*.js',recursive=True)+glob.glob('dist-all/**/*.css',recursive=True))
used=set(re.findall(r'p/([a-z0-9-]+\.webp)',t)); new=sorted(x for x in used if x not in have); free=sorted(x for x in have if x not in used)
print(len(live['files']),'live |',len(used),'used |',len(new),'new names |',len(free),'free')
inl=sorted(new,key=lambda x:os.path.getsize('dist-all/p/'+x))[:max(0,len(new)-len(free))]; new=[x for x in new if x not in inl]; print('inside the page',[(x,os.path.getsize('dist-all/p/'+x)) for x in inl]); open('r18/inline.txt','w').write(','.join(inl))
# short names cannot be the beginning or the end of another one in use
open('r18/as.txt','w').write(','.join(f'{a}:{b}' for a,b in zip(new,free)))
