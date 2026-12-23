# Every size-guide photo in the public catalogue (read only): what sits in the tenth on each side that the 4:5 phone frame cuts away?
import json,io,re,urllib.request,concurrent.futures as cf,collections,sys
from PIL import Image
import numpy as np
S='/tmp/claude-0/s/306294283071/scratchpad/'
src=open(S+'look/src/lib/shopify.ts').read(); dom=re.search(r'SHOPIFY_STORE_PERMANENT_DOMAIN\s*=\s*"([^"]+)"',src).group(1); ver=re.search(r'SHOPIFY_API_VERSION\s*=\s*"([^"]+)"',src).group(1); tok=re.search(r'SHOPIFY_STOREFRONT_TOKEN\s*=\s*"([^"]+)"',src).group(1)
Q='query($c:String){products(first:100,after:$c,query:"vendor:\'Naira Petite\'"){pageInfo{hasNextPage endCursor} nodes{handle title images(first:30){nodes{url altText width height}}}}}'
c=None; ps=[]
while True:
    r=urllib.request.Request(f'https://{dom}/api/{ver}/graphql.json',data=json.dumps({'query':Q,'variables':{'c':c}}).encode(),headers={'Content-Type':'application/json','X-Shopify-Storefront-Access-Token':tok}); d=json.load(urllib.request.urlopen(r,timeout=30))
    if 'errors' in d: print(str(d['errors'])[:300]); sys.exit()
    d=d['data']['products']; ps+=d['nodes']
    if not d['pageInfo']['hasNextPage']: break
    c=d['pageInfo']['endCursor']
allimg=collections.Counter(); sg={}
for p in ps:
    for i in p['images']['nodes']:
        k=round((i['width'] or 1)/(i['height'] or 1),2); g=bool(re.search(r'size\s*guide',i['altText'] or '',re.I)); allimg[(k,g)]+=1
        if g: sg[p['handle']]=i['url']
print('pieces',len(ps),'with a size guide photo',len(sg)); print('shapes (width/height, is a size guide):',allimg.most_common(12)); json.dump(sg,open(S+'study/sg/list.json','w'))
def get(kv):
    h,u=kv
    try:
        r=urllib.request.urlopen(urllib.request.Request(u+('&' if '?' in u else '?')+'width=780',headers={'User-Agent':'Mozilla/5.0','Accept':'image/jpeg,image/png'}),timeout=25); im=Image.open(io.BytesIO(r.read())).convert('RGB'); im.save(f'{S}study/sg/{h}.jpg',quality=88)
        w,ht=im.size
        if w/ht<=0.8: return h,('whole',0,0)
        cut=round((w-ht*0.8)/2); a=np.asarray(im.convert('L')).astype(int); y0,y1=int(ht*0.80),int(ht*0.985)
        def marks(x0,x1):
            b=a[y0:y1,x0:x1]; bg=np.median(b); return int((b<bg-60).sum())
        return h,(f'{w}x{ht} loses {cut}px a side',marks(0,cut-2),marks(w-cut+2,w))
    except Exception as e: return h,(str(e)[:60],-1,-1)
with cf.ThreadPoolExecutor(12) as ex: res=dict(ex.map(get,sg.items()))
print(collections.Counter(v[0] for v in res.values()).most_common(5)); w=[(h,v[1],v[2]) for h,v in res.items() if v[1]>12 or v[2]>12]; print('writing inside the cut part, foot of the picture:',len(w),w[:14])
