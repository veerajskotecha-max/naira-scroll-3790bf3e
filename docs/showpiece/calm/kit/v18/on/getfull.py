"""The shop's own photos in full size: python3 on/getfull.py handle~i ... -> on/full/<handle>~<i>.jpg"""
import json,sys,os,urllib.request,concurrent.futures as cf
C={x['handle']:x for x in json.load(open('../stones/catalogue.json'))}
def get(k):
    f=f'on/full/{k}.jpg'
    if os.path.exists(f) and os.path.getsize(f)>2000: return k,'kept'
    h,i=k.split('~'); u=C[h]['images']['edges'][int(i)]['node']['url']
    for n in range(4):
        try: b=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0','Accept':'image/jpeg,image/png'}),timeout=40).read(); open(f,'wb').write(b); return k,len(b)
        except Exception as e: err=e
    return k,err
with cf.ThreadPoolExecutor(12) as ex:
    for r in ex.map(get,sys.argv[1:]): print(*r)
