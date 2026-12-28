"""The other colours of a ring on her one finger: PYTHONPATH=py python3 on/ringcol.py [handle~Colour …] -> on/rg/<h>~<Colour>.png + .json"""
import sys; sys.path[:0]=['on','py']
from ringlay import *
S={'silver':.96,'bright':1.}
COL={'baguette-eternity-band~Ruby':{'restone':[150,16,1.05,-9]},'baguette-eternity-band~Amethyst':{'restone':[150,-45,.8,5]},'chain-drop-dome-ring~Silver':S,'droplet-open-ring~Gold':{'gild':1.,'silver':0},'granule-dome-ring~Silver':S,'mesh-band-ring~Silver':S,'star-point-band~Silver':S,'tubogas-dome-ring~Silver':S,'watch-link-ring~Silver':S}
if __name__=='__main__':
    L=sys.argv[1:] or list(COL)
    for n in L: h=n.split('~')[0]; O,at,i=lay(h,COL[n]); cv2.imwrite(f'on/rg/{n}.png',O); json.dump({'at':at,'size':O.shape[1::-1]},open(f'on/rg/{n}.json','w')); print(n,np.round(i['ex'],2),i['size'])
    M=[]; [M.extend([n.split('~')[0]] if n.split('~')[0] not in M else []) or M.append(n) for n in L]; sheet(M,'q/rgc.jpg',True,6)
