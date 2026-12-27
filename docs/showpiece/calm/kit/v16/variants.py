import json,glob,cv2,numpy as np,os,re
R=json.load(open('../all/roles.json')); H="baguette-huggies fish-drop-earrings petal-flower-studs baguette-tennis-necklace marquise-drop-choker aquarelle-riviere-bracelet baguette-tennis-bracelet bougainvillea-vine-bracelet clover-garland-bracelet droplet-open-cuff kiss-knot-bangle north-star-bangle silk-mesh-cuff triple-coil-wrap-bangle baguette-eternity-band chain-drop-dome-ring droplet-open-ring granule-dome-ring linked-trio-ring mesh-band-ring star-point-band tubogas-dome-ring watch-link-ring".split()
V=[]
for h in H:
    fs=sorted(glob.glob(f'../stones/all/{h}__*.jpg'),key=lambda f:int(re.findall(r'__(\d+)',f)[0])); row=[]
    for f in fs[:9]:
        I=cv2.imread(f); s=150/max(I.shape[:2]); I=cv2.resize(I,None,fx=s,fy=s,interpolation=cv2.INTER_AREA); C=np.full((168,154,3),255,np.uint8); C[16:16+I.shape[0],2:2+I.shape[1]]=I; n=re.findall(r'__(\d+)',f)[0]; cv2.putText(C,h[:18]+' '+n,(2,12),0,.35,(0,0,200),1,16); row.append(C)
    while len(row)<9: row.append(np.full((168,154,3),255,np.uint8))
    V.append(np.hstack(row))
if len(V)%2: V.append(np.full_like(V[0],255))
k=len(V)//2; cv2.imwrite('q/variants.jpg',np.hstack([np.vstack(V[:k]),np.vstack(V[k:])]),[1,88]); print({h:R.get(h) for h in H})
