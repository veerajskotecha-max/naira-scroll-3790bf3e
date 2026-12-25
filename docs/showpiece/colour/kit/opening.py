"""opening.py: the outline of each opening, drawn from the jewel itself: the empty part inside the hoop, and a little further, so her photo ends under the metal and never beside it -> opening.json"""
import sys,json; sys.path.insert(0,'py')
import numpy as np, cv2
from PIL import Image
from doors2 import DOOR
from doors import DOOR as OLD
KEYS={'bold-dome-huggies':.016,'bold-nocturne-drops':.012,'heart-solitaire-huggies':.005,'molten-panel-bracelet':.018}
out={}; sheet=Image.new('RGB',(4*620,620),'white')
for n,(k,more) in enumerate(KEYS.items()):
    im=Image.open(f'app2/public/p/{k}-jewel.webp').convert('RGBA'); w,h=im.size; a=np.asarray(im.getchannel('A')).astype(np.float32)/255
    old=np.array((DOOR[k].get('clear') or DOOR[k]['clip']) if k=='molten-panel-bracelet' else OLD[k]['clip']); solid=(a>.9).astype(np.uint8); solid=cv2.morphologyEx(solid,cv2.MORPH_CLOSE,np.ones((7,7),np.uint8))
    c,lab=cv2.connectedComponents((solid==0).astype(np.uint8),connectivity=4); inner=np.zeros((h,w),np.uint8); cv2.fillPoly(inner,[(old*[w,h]).round().astype(np.int32)],1)
    ids,cnt=np.unique(lab[(inner>0)&(solid==0)],return_counts=True); outside=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))
    # everything empty that is closed in by metal, and what the old outline covered (another hoop may pass through it)
    if k.startswith('heart'):                                                           # the other hoop runs through this one: what lies inside the front ring, drawn round as one
        hole=np.isin(lab,[i for i,c_ in zip(ids,cnt) if c_>200 and i not in outside and c_>.6*(lab==i).sum()]).astype(np.uint8); ys,xs=np.where(hole>0); hull=cv2.convexHull(np.stack([xs,ys],1).astype(np.int32)); cv2.fillPoly(hole,[hull],1)
    else: hole=np.isin(lab,[i for i,c_ in zip(ids,cnt) if c_>200 and i not in outside]).astype(np.uint8)
    r=round(more*w); fat=cv2.dilate(hole,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1)))
    cs,_=cv2.findContours(fat,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); big=max(cs,key=cv2.contourArea); poly=cv2.approxPolyDP(big,w*.0035,True)[:,0]
    out[k]=[[round(float(x)/w,4),round(float(y)/h,4)] for x,y in poly]; print(k,'closed in' if set(ids)-outside else 'OPEN',len(poly),'points, share',round(float(hole.mean()),3),'was',round(float(inner.mean()),3))
    bg=Image.new('RGBA',im.size,(200,40,160,255)); bg.alpha_composite(im); v=np.asarray(bg.convert('RGB')).copy(); cv2.polylines(v,[poly.astype(np.int32)],True,(0,255,255),4); cv2.polylines(v,[(old*[w,h]).round().astype(np.int32)],True,(255,255,0),3); sheet.paste(Image.fromarray(v).resize((616,round(616*h/w))),(n*620,0))
# the bangle: from the middle of its far side down to the middle of its near one
a=np.asarray(Image.open('app2/public/p/kiss-knot-bangle-jewel.webp').convert('RGBA').getchannel('A')).astype(np.float32)/255; h,w=a.shape; mid=[]
for x in (.0,.06,.12,.18,.24,.30,.36,.44,.52,.60,.68,.76,.84,.92,1.):
    c=a[:,min(w-1,round(x*w))]>.9; ys=np.where(c[round(.36*h):])[0]+round(.36*h); mid.append([x,round(float(np.median(ys))/h,4)])
out['kiss-knot-bangle']=[[-.3,.19],[1.3,.19],[1.3,mid[-1][1]]]+mid[::-1]+[[-.3,mid[0][1]]]; print('kiss-knot-bangle',mid)
json.dump(out,open('opening.json','w')); sheet.save('out/opening.jpg',quality=88)
