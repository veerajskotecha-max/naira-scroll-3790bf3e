"""The other colours of a bracelet on her one wrist: PYTHONPATH=py python3 on/bracecol.py <part> <of> [handle~Colour …] -> on/w0/<h>~<Colour>.png + .json"""
import sys,glob,json; sys.path[:0]=['on','py']
import cv2,numpy as np
from brace import *
S={'silver':.9,'clear':.8}
COL={
'aquarelle-riviere-bracelet~Lavender':{'stone':[-50,8]},'aquarelle-riviere-bracelet~Pink':{'stone':[-10,8]},'aquarelle-riviere-bracelet~White':{'clear':.7},
'baguette-tennis-bracelet~Crystal':{'clear':.7,'stone':None},'baguette-tennis-bracelet~Emerald':{'stone':[152,8]},
'bougainvillea-vine-bracelet~Fuchsia':{'clear':.8},'bougainvillea-vine-bracelet~Violet':{'clear':.8},
'clover-garland-bracelet~White':{'clear':.8},'droplet-open-cuff~Silver':S,'kiss-knot-bangle~Silver':S,'north-star-bangle~Gold':{'clear':0,'silver':None},'silk-mesh-cuff~Silver':S,'triple-coil-wrap-bangle~Silver':S}
for n_ in ('droplet-open-cuff~Silver','kiss-knot-bangle~Silver','north-star-bangle~Gold','silk-mesh-cuff~Silver','triple-coil-wrap-bangle~Silver'): COL[n_]=dict(COL[n_],drawn=n_.split('~')[0])
if __name__=='__main__':
    a,b=int(sys.argv[1]),int(sys.argv[2]); AX={}; [AX.update(json.load(open(f))) for f in glob.glob('on/r/axis-*.json')]; L=sys.argv[3:] or list(COL)
    for n in L[a::b]:
        h=n.split('~')[0]; J=cv2.imread(f'w1/o/{h}.png',-1); I=cv2.imread(f'r25/v/out/{n}-t.png',-1); I=cv2.resize(I,J.shape[1::-1],interpolation=cv2.INTER_CUBIC).astype(np.float32); o=dict(OPT.get(h,{}),**COL[n]); o={k:v for k,v in o.items() if v is not None}
        if o.get('drawn') is None and os.path.exists(f'on/m/{n}.png'): o['drawn']=n
        O,at,d=lay(I,AX[h],o); print(n,np.round(d['ex'],2),d['up']); cv2.imwrite(f'on/w0/{n}.png',O); cv2.imwrite(f'on/w0/{n}-j.png',d['J']); json.dump({'at':at,'size':O.shape[1::-1],'up':d['U'],'ex':[float(q_) for q_ in d['ex']]},open(f'on/w0/{n}.json','w'))
