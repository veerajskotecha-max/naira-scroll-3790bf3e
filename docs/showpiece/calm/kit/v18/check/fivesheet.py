"""PYTHONPATH=py python3 q/fivesheet.py <folder of q/five.cjs> <out prefix> <pieces per sheet> [ear|neck|wrist|ring|all] : shop's studio photo, shop's photo of her | the trial's first photo, its ruler, the near view on her"""
import cv2,json,sys,os,re,numpy as np; sys.path.insert(0,'q')
from six import merged
from miss import kind
D=merged(); R=json.load(open('../all/roles.json')); F,out,per,what=sys.argv[1],sys.argv[2],int(sys.argv[3]),sys.argv[4] if len(sys.argv)>4 else 'all'; W,H=236,300; order=['ear','neck','wrist','ring']; K=[h for k in order for h in sorted(D) if kind(D[h])==k and what in('all',k)]
def fit(I,anchor='c'):
    if I is None: return np.full((H,W,3),225,np.uint8)
    s=min(W/I.shape[1],H/I.shape[0]); I=cv2.resize(I,(max(1,round(I.shape[1]*s)),max(1,round(I.shape[0]*s))),interpolation=cv2.INTER_AREA); J=np.full((H,W,3),255,np.uint8); y=(H-I.shape[0])//2; x=(W-I.shape[1])//2; J[y:y+I.shape[0],x:x+I.shape[1]]=I; return J
def words(h):
    t=open(f'q/all30/words/{h}.txt').read().split('\n'); 
    try: i=next(i for i,l in enumerate(t) if re.match(r'In its real size|Its size|In their real size',l,re.I)); j=next(j for j in range(i,len(t)) if t[j].strip().lower()=='try it on'); return ' '.join(l for l in t[i+1:j] if not re.match(r'^[\d\s]*(cm)?$|Close to life',l))[:230]
    except StopIteration: return ''
S=[]; T=[]
for n,h in enumerate(K):
    r=R.get(h,{}); ref=lambda k: cv2.imread(f"../ref/img/{h}~{r[k]}.jpg") if r.get(k) is not None else None; c=[ref('w') if ref('w') is not None else ref('c'),ref('h')]+[cv2.imread(f'{F}/{h}-{k}.jpg') for k in('first','size','her')]
    row=np.hstack([x for i,q in enumerate(c) for x in (fit(q),np.full((H,10 if i==1 else 2,3),(60,60,200) if i==1 else 180,np.uint8))]); q=np.full((22,row.shape[1],3),235,np.uint8); cv2.putText(q,f'{n+1}. {h}',(4,16),0,.5,(0,0,0),1,16); S.append(np.vstack([q,row])); T.append(f'{n+1}. {h}: {words(h)}')
open(out+'-sizes.txt','w').write('\n'.join(T))
for i in range(0,len(S),per):
    s=S[i:i+per]; 
    while len(s)%2: s.append(np.full_like(S[0],255))
    cv2.imwrite(f'{out}-{i//per:02d}.jpg',np.vstack([np.hstack([s[j],np.full((s[j].shape[0],12,3),90,np.uint8),s[j+1]]) for j in range(0,len(s),2)]),[1,88])
print(len(S),'pieces',-(-len(S)//per),'sheets',S[0].shape)
