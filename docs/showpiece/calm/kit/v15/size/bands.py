"""How wide every bracelet's band is on her, in mm of her wrist (62 dots of ours are 53 mm of her), beside the words of the shop that hold a width."""
import json,re,cv2,numpy as np,glob
T=json.load(open('app3/src/tryon.json')); M={p['handle']:p for p in json.load(open('app3/src/more.json'))}; o=[]; k=0
for h in sorted(T):
    if 'arm' not in T[h] or h.split('-')[-1] in('ring','band') or T[h]['arm'].get('short'): continue
    a=T[h]['arm']; I=cv2.imread(f'w1/o/{h}.png',-1); H,W=I.shape[:2]; r=int(3.3*48); X,Y=int(a['at'][0]*W),int(a['at'][1]*H); I=cv2.copyMakeBorder(I,r,r,r,r,cv2.BORDER_CONSTANT); c=I[Y:Y+2*r,X:X+2*r]; al=c[...,3:]/255.; c=(c[...,:3]*al+235*(1-al)).astype(np.uint8); c=cv2.resize(c,(330,330),interpolation=cv2.INTER_CUBIC); mm=330/(2*r)*48*6.2/53
    for i in range(0,31,5): cv2.line(c,(4+round(i*mm),4),(4+round(i*mm),12),(0,0,255),1)
    q=[d for d in M[h].get('details') or [] if re.search(r'\d ?mm',d.replace('\xa0',' '))]; cv2.putText(c,f'{k} {h[:34]}',(4,324),0,.42,(0,0,200),1,16); print(k,h,'|',' | '.join(x.replace('\xa0',' ')[:110] for x in q[:3])); o.append(c); k+=1
n=8
while len(o)%n: o.append(np.full_like(o[0],255))
R=[np.hstack(o[i:i+n]) for i in range(0,len(o),n)]
for i in range(0,len(R),5): cv2.imwrite(f'q/bands{i//5}.jpg',np.vstack(R[i:i+5]),[1,88])
