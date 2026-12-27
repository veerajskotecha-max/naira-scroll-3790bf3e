"""python3 r22/lines.py: is there a hair of the next picture in the last or first rows of a part of a strip?"""
import cv2,numpy as np,json,re
refs=set()
def w(o):
    if isinstance(o,dict): [w(v) for v in o.values()]
    elif isinstance(o,list): [w(v) for v in o]
    elif isinstance(o,str) and re.search(r'\.webp#[\d.]+,[\d.]+,[\d.]+$',o): refs.add(o)
for f in('more','calm','shop'): w(json.load(open(f'app3/src/{f}.json')))
C={}; bad=[]
for r in sorted(refs):
    f,p=r.split('#'); t,h,H=map(float,p.split(','))
    if f not in C: C[f]=cv2.imread('app3/public/'+f)
    I=C[f]; W=I.shape[1]; g=I.min(2).astype(int); a=t*W; b=(t+h)*W
    for say,edge,near in(('foot',g[int(np.floor(b))-1:int(np.ceil(b))+1],g[int(b)-7:int(b)-3]),('top',g[max(0,int(np.floor(a))-1):int(np.ceil(a))+1],g[int(a)+4:int(a)+8])):
        if not len(edge) or not len(near): continue
        n=int((near.min(0)-edge.min(0)>25).sum())
        if n>.04*W: bad.append((n,say,r,round(a,2),round(b,2),I.shape[:2]))
bad.sort(reverse=True); print(len(refs),'parts',len(bad),'with a line'); [print(x) for x in bad[:24]]
