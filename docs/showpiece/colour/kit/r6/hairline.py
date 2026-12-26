"""python3 r6/hairline.py <folder> <dpr>   where the front half of a jewel meets its back half: is there a line darker (or lighter) than both sides?"""
import sys,json,glob,os,re
sys.path.insert(0,'py')
import numpy as np
from PIL import Image
d,dpr=sys.argv[1],float(sys.argv[2]); out=[]
for f in sorted(glob.glob(d+'/*.png')):
    k=os.path.basename(f)[:-4]; q=json.load(open(f[:-4]+'.json'))
    m=re.match(r'polygon\((.*)',q['near'] or '')
    if not m: out.append((k,'whole')); continue
    J=[p for p in json.load(open('app2/src/colour.json')) if p['key']==k][0]['jewel']['near']
    a=np.asarray(Image.open(f).convert('L')).astype(float); H,W=a.shape
    P=[((q['x']+x*q['w'])*dpr,(q['y']+y*q['h'])*dpr,t) for x,y,t in J]; worst=[]
    for i in range(len(P)):
        (x0,y0,t0),(x1,y1,t1)=P[i],P[(i+1)%len(P)]; n=int(max(abs(x1-x0),abs(y1-y0)))
        if n<6: continue
        nx,ny=-(y1-y0),(x1-x0); L=np.hypot(nx,ny); nx/=L; ny/=L
        run=[]
        for s in range(n):
            x,y=x0+(x1-x0)*s/n,y0+(y1-y0)*s/n
            if not(5<x<W-6 and 5<y<H-6): continue
            g=lambda o:a[int(round(y+ny*o)),int(round(x+nx*o))]
            mid=[g(o) for o in (-1,-.5,0,.5,1)]; s1=(g(3)+g(4))/2; s2=(g(-3)+g(-4))/2
            if abs(s1-s2)>12: continue
            run.append((min(s1,s2)-min(mid), max(mid)-max(s1,s2)))
        if len(run)>8:
            r=np.array(run); dark=np.median(r[:,0]); light=np.median(r[:,1])
            if dark>3 or light>3: worst.append((i,round(x0/dpr),round(y0/dpr),round(x1/dpr),round(y1/dpr),'under',t0,t1,'n',len(run),'darker',round(float(dark),1),'lighter',round(float(light),1)))
    out.append((k,worst or 'clean'))
for o in out:
    if o[1] not in('clean','whole'): print(o[0]); [print('    ',w) for w in o[1]]
print('clean:',[o[0] for o in out if o[1]=='clean'],'whole:',[o[0] for o in out if o[1]=='whole'])
