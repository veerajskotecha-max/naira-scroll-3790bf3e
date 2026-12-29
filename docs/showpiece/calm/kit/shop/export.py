"""The trial's photographs and texts for the shop's own code: every photograph a file of its own, named after what it
shows and after its content (so a browser may keep it for a year); a light list of all pieces; and one small file of
texts and photographs for each product page. Reads ship/merged.json (merge.mjs) and ship/live.json (live.ts)."""
import json,re,os,io,sys,hashlib,unicodedata
from multiprocessing import Pool
from PIL import Image
S='S/'
SRC=S+'trial/app3/public/'; SHOP=S+'ship/'; PICS=SHOP+'public/assets/j/'; DATA=SHOP+'src/data/calm/'
URL='/assets/j/'
D=json.load(open(S+'trial/ship/merged.json')); LIVE={p['handle']:p for p in json.load(open(S+'trial/ship/live.json'))}
KIN=json.load(open(S+'trial/app3/src/kin.json'))
slug=lambda s: re.sub(r'[^a-z0-9]+','-',unicodedata.normalize('NFD',s).encode('ascii','ignore').decode().lower()).strip('-')

# ---- names: what a photograph shows, the first use of it counts
NAME={}
def say(ref,name):
    if ref and ref not in NAME: NAME[ref]=slug(name)
for m in D['marks']: say(m['mark'],'stone '+m['say'])
for p in D['all']:
    h=p['handle']
    say(p['tile']['piece'],h); say(p['tile'].get('on'),h+' worn small')
    say(p['whole']['src'],h+' whole'); say(p['whole']['thumb'],h+' whole small')
    if p.get('small'): say(p['small']['src'],h+' on white'); say(p['small']['thumb'],h+' on white small')
    say(p['jewel']['src'],h+' close up'); say(p['jewel'].get('shade'),h+' shadow')
    say(p['her']['on'],h+' worn'); say(p['her'].get('near'),h+' worn near')
    if p['her'].get('lay'): say(p['her']['lay']['src'],h+' try on')
    if p['her'].get('ear'): say(p['her']['ear']['src'],h+' earrings try on')
    if p.get('mark'): say(p['mark'],'stone '+h)
    if p.get('link'): say(p['link'],h+' stone')
    if p['stays'].get('photo'): say(p['stays']['photo'],h+' metal')
    if (p.get('real') or {}).get('of'): say(p['real']['of']['src'],h+' on the ruler'); say(p['real']['of'].get('thumb'),h+' on the ruler small')
    for c in p.get('choice') or []:
        for o in c['of']:
            k=f"{h} {o['say']}"
            say(o.get('mark'),'stone '+k); say(o.get('tile'),k)
            if o.get('whole'): say(o['whole']['src'],k+' whole'); say(o['whole']['thumb'],k+' whole small')
            say(o.get('jewel'),k+' close up')
            if o.get('her'):
                say(o['her']['on'],k+' worn'); say(o['her'].get('near'),k+' worn near')
                if o['her'].get('lay'): say(o['her']['lay']['src'],k+' try on')
                say(o['her'].get('twin'),k+' worn again')
for p in D['all']:
    for f in p['photos']:
        say(f['src'], 'naira gift box' if f['say']=='How it arrives' else p['handle']+' '+f['say'])
        say(f.get('shade'),p['handle']+' shadow')
for i,r in enumerate(D['reels']): say(r['cover'],f'film {i+1}')
for r in D['reviews']:
    for i,f in enumerate(r.get('photos') or []): say(f,f"customer photo {r['on']} {i+1}")
say(D['model']['photo']['src'],'try on her'); say(D['model']['hand']['src'],'try on her hand')
OWN={'p/made.webp':'custom outfits','p/press.webp':'as featured in','p/chain-thumb.webp':'toggle link chain gift'}
for f,n in OWN.items(): say(f,n)
left=set()
def walk(o):
    if isinstance(o,dict): [walk(v) for v in o.values()]
    elif isinstance(o,list): [walk(v) for v in o]
    elif isinstance(o,str) and re.match(r'^p/\S+\.webp(#|$)',o) and o not in NAME: left.add(o)
walk([{k:v for k,v in p.items() if k not in('links',)} for p in D['all']]); walk([D['reels'],D['reviews'],D['marks'],D['model']])
if left: print('without a name:',len(left),sorted(left)[:8]); sys.exit(1)

def cut(ref):
    f,_,at=ref.partition('#')
    if at:
        top,tall,high=map(float,at.split(',')[:3])
        im=Image.open(SRC+f); w=im.width
        im=im.crop((0,round(top*w),w,min(im.height,round((top+tall)*w))))
        b=io.BytesIO(); im.save(b,'WEBP',quality=88,method=6); raw=b.getvalue(); ratio=round(im.height/im.width,4)
    else: raw=open(SRC+f,'rb').read(); ratio=None
    file=f"{NAME[ref][:70].strip('-')}-{hashlib.sha1(raw).hexdigest()[:8]}.webp"
    out=PICS+file
    if not os.path.exists(out): open(out,'wb').write(raw)
    return ref,URL+file+(f'#{ratio:g}' if ratio else ''),len(raw)

if __name__=='__main__':
    os.makedirs(PICS+'d',exist_ok=True); os.makedirs(DATA,exist_ok=True)
    refs=sorted(NAME)
    with Pool(4) as pool: done=pool.map(cut,refs,chunksize=6)
    NEW={r:n for r,n,_ in done}
    json.dump(NEW,open(S+'trial/ship/pictures.json','w'),indent=0,ensure_ascii=False)
    print(len(refs),'photographs,',len(set(NEW.values())),'files,',round(sum(b for _,_,b in done)/1e6,1),'MB')
