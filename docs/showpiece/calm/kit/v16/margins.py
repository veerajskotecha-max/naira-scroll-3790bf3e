"""How much white there is above and below each piece in its picture in the shop: what can be cut off a box without touching a piece."""
import json,cv2,numpy as np,re,os
M=json.load(open('app3/src/more.json')); C={p['handle']:p for p in json.load(open('app3/src/calm.json'))}
cache={}
def part(src):
    f,_,r=src.partition('#'); f='app3/public/'+f
    if f not in cache: cache[f]=cv2.imread(f)
    I=cache[f]
    if not r: return I
    v=[float(x) for x in r.split(',')]; H,W=I.shape[:2]
    if len(v)==3:
        # strip in widths: top, tall, high (sheet's height in widths of the picture)
        top,tall,high=v; w=H/high
        return I[int(top*w):int((top+tall)*w)]
    x,y,w,h=v; return I[int(y*H):int((y+h)*H),int(x*W):int((x+w)*W)]
R=[]
for p in M:
    q={**C.get(p['handle'],{}),**p}
    S=[(q.get('tile') or {}).get('piece')]+[o.get('tile') for c in q.get('choice') or [] for o in c['of']]
    for s in {x for x in S if x}:
        I=part(s); H,W=I.shape[:2]
        d=(255-I.astype(int)).max(2)>14
        rows=np.where(d.mean(1)>.004)[0]
        if len(rows): R.append((rows[0]/H,1-rows[-1]/H,q['handle'],q.get('tile',{}).get('ar'),round(H/W,3)))
R.sort(key=lambda r:min(r[0],r[1]))
json.dump(R,open('q/margins.json','w'))
a=np.array([min(r[0],r[1]) for r in R]); print(len(R),'under .03',(a<.03).sum(),'.055',(a<.055).sum(),'.08',(a<.08).sum())
print(sorted({r[4] for r in R}))
for r in R[:45]: print([round(x,3) if isinstance(x,float) else x for x in r])
