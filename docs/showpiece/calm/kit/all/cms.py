"""how wide the whole piece in its photo is, in centimetres -> cms.json"""
import json,cv2,numpy as np,re
O=json.load(open('order.json'));m=json.load(open('more.json'));out={};show=[]
for h in O:
    q=m[h]
    if not re.fullmatch(r'[LWH][\d.]+',q.get('how','')):
        if 'how' in q: show.append(f"{O.index(h)} {h} how={q['how']!r}")
        continue
    a=cv2.imread(f'w/{h}-w-a.png',0);n,lab,st,_=cv2.connectedComponentsWithStats((a>90).astype(np.uint8));i=1+int(np.argmax(st[1:,4]))
    _,(p,r),_=cv2.minAreaRect(cv2.findNonZero((lab==i).astype(np.uint8)));px={'L':max(p,r),'W':st[i,2],'H':st[i,3]}[q['how'][0]]
    t=json.load(open(f'tile/{h}.json'));out[h]=round(t['box'][2]*900/t['k']*float(q['how'][1:])/px,2);show.append(f"{O.index(h)} {h[:26]} {q['how']} {out[h]} high {out[h]*t['box'][3]*1.25/t['box'][2]:.2f}")
json.dump(out,open('cms.json','w'))
for i in range(0,len(show),3): print(' | '.join(show[i:i+3]))
