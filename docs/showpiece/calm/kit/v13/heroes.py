"""The opening picture of every piece, large, on sheets. PYTHONPATH=py python3 r22/heroes.py -> q/hero-<n>.jpg"""
import json,cv2,numpy as np,sys
from PIL import Image,ImageDraw
P={p['handle']:p for p in json.load(open('app3/src/calm.json'))}; [P.setdefault(p['handle'],p) for p in json.load(open('app3/src/more.json'))]
T={}
def pic(s):
    f,_,q=s.partition('#'); I=T.setdefault(f,np.asarray(Image.open('app3/public/'+f).convert('RGBA'))); H,W=I.shape[:2]
    if q:
        t,h,H0=[float(v) for v in q.split(',')][:3]; I=I[round(t*W):round((t+h)*W)] if len(q.split(','))==3 else I
    a=I[...,3:].astype(np.float32)/255; return (I[...,:3]*a+255*(1-a)).astype(np.uint8)
hs=[h for h in P if P[h].get('jewel')]; print(len(P),len(hs)); C,Rw=8,5; N=C*Rw; json.dump(hs,open('q/heroes.json','w'))
for n in range(0,len(hs),N):
    S=Image.new('RGB',(C*330,Rw*346),(255,255,255)); d=ImageDraw.Draw(S)
    for j,h in enumerate(hs[n:n+N]):
        I=Image.fromarray(pic(P[h]['jewel']['src'])); I.thumbnail((322,322),Image.LANCZOS); x,y=(j%C)*330,(j//C)*346; S.paste(I,(x+4+(322-I.width)//2,y+(322-I.height)//2)); d.text((x+6,y+326),h,fill=(160,0,0)); d.rectangle([x,y,x+329,y+345],outline=(225,225,225))
    S.save(f'q/hero-{n//N}.jpg',quality=88)
