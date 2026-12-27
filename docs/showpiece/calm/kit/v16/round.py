# r25/round.py <walk phone> <walk computer> <near dir> <out dir> <seed> : the pictures for a blind rating: two walks and twenty pieces on her, picked by lot
import cv2,json,sys,random,subprocess,os,numpy as np
P,W,N,O,seed=sys.argv[1:6]; os.makedirs(O,exist_ok=True)
K={p['handle']:p for p in json.load(open('app3/src/calm.json'))}; M={p['handle']:{**K.get(p['handle'],{}),**p} for p in json.load(open('app3/src/more.json'))}
R=random.Random(int(seed)); by=lambda q:sorted(h for h,p in M.items() if p['place']==q and os.path.exists(f'{N}/{h}.jpg')); H=R.sample(by('hand'),10)+R.sample(by('ear'),6)+R.sample(by('neck'),4); R.shuffle(H); V=[]
for h in H:
    I=cv2.resize(cv2.imread(f'{N}/{h}.jpg'),(402,482),interpolation=cv2.INTER_AREA)[:478]
    s=' '.join((M[h].get('real') or {}).get('say') or [M[h].get('size') or '']).replace('\xa0',' ').replace('×','x').replace('“','').replace('”','').replace('Try it on shows it on her in its true size.',''); t=np.full((42,402,3),255,np.uint8); cv2.putText(t,M[h]['name'].encode('ascii','ignore').decode()[:44],(4,16),0,.45,(0,0,170),1,16); cv2.putText(t,s.encode('ascii','ignore').decode()[:62],(4,34),0,.38,(0,0,170),1,16); V.append(np.vstack([t,I])); print(h,'|',s)
for k in range(2): S=V[k*10:k*10+10]; cv2.imwrite(f'{O}/tryon-{k+1}.jpg',np.vstack([np.hstack(S[:5]),np.hstack(S[5:])]),[1,90])
run=lambda *a: subprocess.run(['python3','r25/errand.py',*map(str,a)],check=True)
for k in range(4): run(P,f'{O}/phone-{k+1}.jpg',k*7,min(26,k*7+7),4,390)
for k in range(5): run(W,f'{O}/computer-{k+1}.jpg',k*6,min(26,k*6+6),2,900)
