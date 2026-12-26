# read off the measuring sheets (tenths of the photo's width, from the top of the cell): top of her ear, end of her lobe
import json,numpy as np,cv2
O=json.load(open('order.json'));R=json.load(open('roles.json'));AT=json.load(open('hs2/at.json'));PL=json.load(open('place.json'))
E="0:.9,5.7 1:.1,2.9 2:.6,3.0 3:1.0,3.4 4:.8,3.2 5:.3,3.2 6:.1,2.6 7:.4,2.7 8:.4,2.6 9:.4,4.2 10:.3,3.3 11:1.3,4.7 12:.1,5.6 13:-.1,3.3 14:.7,3.2 15:0,3.1 16:1.1,7.6 17:.8,4.6 18:-.5,2.8 19:.9,3.8 20:.4,3.8 21:.8,4.9 22:.4,3.2 23:.5,3.3 24:1.9,4.7 25:.3,5.6 26:.6,4.9 27:.7,3.0 28:.4,3.2 29:-.1,3.3 30:.4,2.9 31:.1,2.5 32:.8,4.5 33:0,3.1 34:.7,4.7 35:.3,5.4 36:.7,4.5 37:0,2.4 38:.4,4.3 39:.5,4.4 40:.7,3.7 41:.1,3.1 42:.2,3.2 43:1.1,3.1 44:.7,4.1 45:.1,5.6 46:.5,3.4 47:.5,2.5 48:1.2,4.7 49:.3,2.6 50:0,3.0 51:0,2.1 52:.7,2.9 53:.6,4.4 54:.3,3.2 55:0,2.8 56:0,2.9 57:.3,2.9 58:.4,4.5 59:.1,2.5 60:.1,2.9 61:.7,4.3 62:.7,4.1 63:.3,2.9 64:.7,3.1 65:.8,4.3 66:0,2.8 67:0,3.8"
out={}
for t in E.split():
    i,v=t.split(':'); i=int(i); a,b=map(float,v.split(',')); k=O[i]; n=R[k]['h']; I=cv2.imread(f'hs2/{k}-{n}.png'); h,w=I.shape[:2]; x,y=PL.get(k) or AT[f'{k}:{n}']; s=380/w; Y=int(np.clip(y*h*s-190,0,max(0,int(h*s)-380)))
    out[k]={'ear':round((b-a)/10,3),'lobe':round((Y+b*38)/s/w,4)}
out['emerald-square-ear-cuff']={'ear':.49,'lobe':.54}   # another photo (again.py)
json.dump(out,open('ears.json','w')); print(len(out))
