import cv2,json,numpy as np
from multiprocessing import Pool
O=json.load(open('order.json'));R=json.load(open('roles.json'))
def f(k):
    n=R[k]['h']
    if n is None: return None
    I=cv2.imread(f'hs2/{k}-{n}.png'); I=cv2.resize(I,(250,int(I.shape[0]*250/I.shape[1])),interpolation=cv2.INTER_AREA); L=cv2.cvtColor(I.astype(np.float32)/255,cv2.COLOR_BGR2LAB); l,a,b=L[...,0],L[...,1],L[...,2]
    m=(l>32)&(l<78)&(a>6)&(b>8)&(a<34)&(b<48); d=(l<22); 
    return k,[round(float(np.median(q[m])),1) for q in(l,a,b)],[round(float(np.median(q[d])),1) if d.sum()>300 else None for q in(l,a,b)]
with Pool(4) as p: r=[x for x in p.map(f,O) if x]
json.dump({k:[s,h] for k,s,h in r},open('tone.json','w'))
for lo,hi,nm in((0,68,'ears'),(68,110,'neck'),(110,184,'wrist'),(184,222,'hand')):
    q=[(k,s,h) for k,s,h in r if lo<=O.index(k)<hi]; A=np.array([s for _,s,_ in q]); print(nm,'median',np.median(A,0),'p10',np.percentile(A,10,0),'p90',np.percentile(A,90,0))
    for k,s,h in sorted(q,key=lambda t:t[1][2]-t[1][1])[:24]: print('  ',O.index(k),k[:26],s,h,'b-a',round(s[2]-s[1],1))
