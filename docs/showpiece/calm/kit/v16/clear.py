"""Earrings on her: clear stones and silver lose the warm cast of the photograph they were cut from; gold and coloured stones stay. Always starts from the kept files.
PYTHONPATH=py python3 r25/clear.py   (after r25/verdant.py)"""
import cv2,numpy as np,json,os
M={p['handle']:p for p in json.load(open('app3/src/more.json'))}; T=json.load(open('app3/src/tryon.json')); D={}
KEEP={'prism-emerald-cut-hoops','prism-cluster-studs-silver','prism-pear-drop-hoops','lilac-flutter-studs','baguette-huggies','verdant-cushion-studs'}
for h,t in T.items():
    if 'lobe' not in t: continue
    f,_,r=t['lobe']['src'].partition('#')
    D.setdefault(f,[]).append((h,[float(x) for x in r.split(',')] if r else None))
S=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1)); V=[]; n=0
for f,L in sorted(D.items()):
    p='app3/public/'+f; k='r25/v/'+os.path.basename(f)[:-5]+'-warm.webp'
    if not os.path.exists(k): open(k,'wb').write(open(p,'rb').read())
    I=cv2.imread(k,-1); O=I.copy(); H,W=I.shape[:2]; done=0
    if I.ndim<3 or I.shape[2]<4: print('no alpha',f); continue
    for h,r in L:
        if h in KEEP or h not in M: continue
        x0,y0,x1,y1=(0,0,W,H) if not r else (round(r[0]*W),round(r[1]*H),round((r[0]+r[2])*W),round((r[1]+r[3])*H)); K=I[y0:y1,x0:x1]
        l=cv2.cvtColor(K[...,:3].astype(np.float32)/255,cv2.COLOR_BGR2LAB); c=np.hypot(l[...,1],l[...,2]); a=np.degrees(np.arctan2(l[...,2],l[...,1]))
        silver='hodium' in (M[h].get('metal') or '') and 'old' not in (M[h].get('metal') or '')
        warm=S((a+30)/25)*S((112-a)/20); w=warm*(S((46-c)/14) if silver else S((27-c)/9)*S((l[...,0]-38)/16)); w=cv2.GaussianBlur(w,(0,0),.8)
        pearl='pearl' in h; q=(.82 if silver else .72)*(.6 if pearl else 1); l[...,1]*=1-w*q; l[...,2]*=1-w*q*(.92 if silver else .85)
        if not pearl: l[...,0]=np.clip(l[...,0]+w*(4 if silver else 5)*S((l[...,0]-35)/30),0,100)
        if h=='verdant-drop-earrings':
            g=S((c-14)/10)*S((a-125)/18)*S((215-a)/10); g=cv2.GaussianBlur(g,(0,0),.8); t=np.radians(np.where(g>0,a+22*g,a)); c2=np.hypot(l[...,1],l[...,2]); l[...,1]=np.where(g>.02,c2*np.cos(t),l[...,1]); l[...,2]=np.where(g>.02,c2*np.sin(t),l[...,2]); l[...,0]=np.clip(l[...,0]+6*g,0,100)
        o=np.clip(cv2.cvtColor(l,cv2.COLOR_LAB2BGR)*255,0,255).round().astype(np.uint8); m=K[...,3:]>0; O[y0:y1,x0:x1,:3]=np.where(m,o,K[...,:3]); done+=1; n+=1
        def sh(Z,b): Z=(Z[...,:3]*(Z[...,3:]/255.)+np.array(b)*(1-Z[...,3:]/255.)).astype(np.uint8); s=190/max(Z.shape[:2]); Z=cv2.resize(Z,None,fx=s,fy=s,interpolation=cv2.INTER_AREA if s<1 else cv2.INTER_CUBIC); q=np.full((190,190,3),b,np.uint8); q[:Z.shape[0],:Z.shape[1]]=Z[:190,:190]; return q
        v=np.hstack([sh(K,(96,130,176)),sh(O[y0:y1,x0:x1],(96,130,176))]); cv2.putText(v,h[:34],(3,11),0,.36,(255,255,255),1,16); V.append(v)
    if done: cv2.imwrite(p,O,[cv2.IMWRITE_WEBP_QUALITY,92])
V+=[np.zeros_like(V[0])]*(-len(V)%7); cv2.imwrite('q/clear.jpg',np.vstack([np.hstack(V[i:i+7]) for i in range(0,len(V),7)]),[1,88]); print(n,'earrings',len(D),'files')
