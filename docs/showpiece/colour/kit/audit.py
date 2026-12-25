import json,sys,glob,re,numpy as np
from PIL import Image
def lum(c):
    c=np.asarray(c,float)/255; c=np.where(c<=.03928,c/12.92,((c+.055)/1.055)**2.4); return c@np.array([.2126,.7152,.0722])
seen=set(); n=0; small=[]; low=[]; taps=[]; side=set()
for f in sorted(sum((glob.glob(d+'/*.json') for d in sys.argv[1:]),[])):
    g=json.load(open(f)); im=np.asarray(Image.open(f[:-4]+'png').convert('RGB')); H,W=im.shape[:2]; where='/'.join(f.split('/')[-2:])[:-5]
    side.add(g['side'])
    for t in g['taps']: taps.append((t,where))
    for t in g['words']:
        n+=1
        x0,y0,x1,y1=[int(round(v)) for v in (t['x'],t['y'],t['x']+t['w'],t['y']+t['h'])]
        a=im[max(0,y0):min(H,y1),max(0,x0):min(W,x1)]
        if a.size<30: continue
        m=[float(v) for v in re.findall(r'[\d.]+',t['colour'])]; al=(m[3] if len(m)>3 else 1)*t['alpha']; c=np.array(m[:3])
        bg=a.reshape(-1,3).astype(float); L=lum(bg); T=lum(c*al+bg*(1-al)); r=(np.maximum(L,T)+.05)/(np.minimum(L,T)+.05); worst=float(np.percentile(r,10))
        big=t['size']>=24 or (t['size']>=18.66 and t['weight']>=700); need=3 if big else 4.5
        if t['size']<12: small.append((t['size'],t['said'],where))
        if worst<need and not t['off'] and al>.6: low.append((round(worst,2),need,t['size'],t['said'],t['cls'],where))
print(n,'pieces of text; sideways',side)
print('under 12px:',sorted(set((a,b) for a,b,_ in small)) or 'none')
d={}
for r in low: d.setdefault((r[3],r[4]),[]).append(r)
print('low contrast:', 'none' if not d else ''); 
for k,v in sorted(d.items(),key=lambda x:min(x[1])[0]): m=min(v); print(' ',m[0],'needs',m[1],f'{m[2]:.0f}px',k,'in',sorted({x[5] for x in v})[:4])
u={}
for t,w in taps: u.setdefault(re.sub(r'\d+ of \d+','n',t),set()).add(w)
print('taps under 44:', 'none' if not u else ''); [print('  ',k,sorted(v)[:3]) for k,v in u.items()]
