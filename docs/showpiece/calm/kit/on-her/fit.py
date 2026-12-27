"""How large each first photo stands: the same measure for all. python3 r21/fit.py [write]  -> jewel.fit (and soft: its sides go out softly) in more.json and calm.json"""
import json,cv2,numpy as np,sys
R=json.load(open('q/room.json')); M=json.load(open('app3/src/more.json')); C=json.load(open('app3/src/calm.json')); cm={p['handle']:p for p in C}
WIDE,TALL,SIDE=276,326,272          # of a room 336 wide and 416 high
SOFT={'cushion-solitaire-studs':.82,'lumiere-oval-solitaire-studs':.86,'emerald-cut-solitaire-studs':.88}   # the band, or its shadow, runs out of the photo
def part(s):
    f,_,q=s.partition('#'); I=cv2.imread('app3/public/'+f); W=I.shape[1]
    if q: t,tall,high=map(float,q.split(',')); I=I[round(t*W):round((t+tall)*W)]
    return I
out=[]
for p in M:
    h=p['handle']; r=R.get(h); j=p.get('jewel') or cm.get(h,{}).get('jewel')
    if not r or not j: continue
    I=part(j['src']); H,W=I.shape[:2]; k=r['img'][2]/W; m=(I.min(2)<196).astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5),np.uint8)); n,l,st,_=cv2.connectedComponentsWithStats(cv2.dilate(m,np.ones((9,9),np.uint8)))
    ks=[i for i in range(1,n) if st[i,4]>.004*H*W]
    if not ks: continue
    x0=min(st[i,0] for i in ks); y0=min(st[i,1] for i in ks); x1=max(st[i,0]+st[i,2] for i in ks); y1=max(st[i,1]+st[i,3] for i in ks); cut=x0<=6 or x1>=W-6 or y0<=6 or y1>=H-6
    bw,bh=(x1-x0)*k,(y1-y0)*k; f=1.
    if h in SOFT: f=SOFT[h]
    elif not cut:
        s=(bw*bh)**.5; f=min(1,WIDE/bw,TALL/bh,SIDE/s)
        if f>.985: f=min(1.22,WIDE/bw,TALL/bh,.62*336/s) if s<.56*336 else 1.
        if .97<f<1.03: f=1.
    f=float({'bold-dome-huggies':.86,'prism-pear-drop-hoops':.87,'monochrome-enamel-hoops':.93,'chain-drop-dome-ring':.98}.get(h,f))
    out.append((round(f,3),round(bw),round(bh),bool(cut),h,((x0+x1)/2/W,(y0+y1)/2/H)))
for a in(sorted([o for o in out if o[0]<1]),sorted([o for o in out if o[0]>1],reverse=True)): print(len(a)); print(*[o[:5] for o in a],sep='\n')
if 'write' in sys.argv:
    by={o[4]:o for o in out}
    for f,L in(('more',M),('calm',C)):
        for p in L:
            j=p.get('jewel'); o=by.get(p['handle'])
            if not j or not o: continue
            j.pop('fit',None); j.pop('soft',None)
            if o[0]!=1: j['fit']=[float(o[0]),round(float(o[5][0]),3),round(float(o[5][1]),3)]
            if p['handle'] in SOFT: j['soft']=1
        json.dump(L,open(f'app3/src/{f}.json','w'),ensure_ascii=False,separators=(',',':'))
