"""Where the letters stand in a jewel: python3 shade.py
   near2.json            the near part's outline, every point marked 1 where it runs over the jewel itself (the far part goes on under it there) and 0 over its shadow (the two only meet)
   app2/public/p/*-shade  the far part a little out of the light, in the page's own colour, softly towards the near part"""
import sys, json, os; sys.path.insert(0,'py')
import numpy as np, cv2
from PIL import Image
from fields import FIELD, LIGHT
NEAR=json.load(open('near.json')); C={d['key']:d for d in json.load(open('app2/src/colour.json'))}
hexa=lambda x:np.array([int(x[i:i+2],16) for i in (1,3,5)],np.float32)
W=720; out={}; size=0
STRONG={'bold-dome-huggies':.16,'molten-panel-bracelet':.46,'kiss-knot-bangle':.3,'heart-solitaire-huggies':.34,'prism-pear-drop-hoops':.34,'silver':.5,'crystal':.3,'amethyst':.66,'pearl-legacy-necklace':.22,'emerald-deco-hoops':.68,'monochrome-enamel-hoops':.34}
for k,near in NEAR.items():
    j=C[k]['jewel']; im=Image.open(f'app2/public/p/{k}-jewel.webp').convert('RGBA'); A0=np.asarray(im.getchannel('A')).astype(np.float32)/255; h0,w0=A0.shape
    solid=cv2.erode(A0,np.ones((3,3)))>.93
    at=lambda x,y:0<=x<1 and 0<=y<1 and bool(solid[int(y*h0),int(x*w0)])
    pts=[]; n=len(near)
    for i,(a,b) in enumerate(zip(near,near[1:]+near[:1])):
        N=max(2,int(np.hypot((b[0]-a[0])*w0,(b[1]-a[1])*h0)/3)); run=[at(a[0]+(b[0]-a[0])*t/N,a[1]+(b[1]-a[1])*t/N) for t in range(N+1)]
        # short holes and short hits do not count
        r=np.array(run,np.uint8); r=cv2.morphologyEx(r[None],cv2.MORPH_CLOSE,np.ones((1,5)))[0] if len(r)>8 else r
        p=lambda t:[round(a[0]+(b[0]-a[0])*t/N,4),round(a[1]+(b[1]-a[1])*t/N,4)]
        pts.append(p(0)+[int(r[0])])
        for t in range(1,N+1):
            if r[t]!=r[t-1]:
                q=[p(t-1)+[int(r[t-1])],p(t)+[int(r[t])]]
                pts+=q
    # one point for every place
    clean=[]
    for p in pts:
        if clean and np.hypot((clean[-1][0]-p[0])*w0,(clean[-1][1]-p[1])*h0)<2.5: clean[-1][2]|=p[2]; continue
        clean.append(p)
    out[k]=clean
    H=round(W*h0/w0); a=cv2.resize(A0,(W,H),interpolation=cv2.INTER_AREA); m=np.zeros((H,W),np.uint8)
    # the outline may leave the photo, so it is drawn on a larger sheet
    big=np.zeros((H*2,W*2),np.uint8); cv2.fillPoly(big,[np.array([[(x*W)+W/2,(y*H)+H/2] for x,y in near],np.float32).round().astype(np.int32)],255); m=big[H//2:H//2+H,W//2:W//2+W]
    d=cv2.distanceTransform((m==0).astype(np.uint8),cv2.DIST_L2,5)/W; soft=30/(j['w']*390); t=np.clip(d/soft,0,1); t=t*t*(3-2*t)
    s=STRONG.get(k,.36); al=np.power(a,.55)*(a>.02)*t*s                                                   # as much on an edge as it takes for the edge not to shine through
    col=hexa(FIELD[k])*(1 if k in LIGHT else .34)
    rgba=np.dstack([np.broadcast_to(col,(H,W,3)),al*255]).round().astype(np.uint8)
    f=f'app2/public/p/{k}-shade.webp'; Image.fromarray(rgba,'RGBA').save(f,'WEBP',quality=30,alpha_quality=82,method=6,exact=True); size+=os.path.getsize(f)
    print(k,len(near),'->',len(clean),'points,',sum(p[2] for p in clean),'on the jewel;',os.path.getsize(f)//102.4/10,'KB')
json.dump(out,open('near2.json','w')); print(size//1024,'KB in all')
