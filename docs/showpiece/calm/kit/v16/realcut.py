"""the bracelet itself cut out of the shop's own photo of her in that colour -> r25/real/<name>.png (with alpha). PYTHONPATH=py:../models python3 r25/realcut.py"""
import cv2,numpy as np,sys; sys.path[:0]=['../models']; import sam
from scipy import ndimage as nd
J={'fuchsia':('real-boug05','bougainvillea--05',(600,900,900,1240),[([(668,962),(684,958),(660,978)],(652,948,694,1000)),([(674,976),(672,995),(690,1005)],(652,948,700,1016)),([(710,1036),(696,1020),(728,1018),(734,1034),(722,1052),(702,1054),(692,1040)],(678,1000,744,1072)),([(738,1072),(750,1098),(774,1105),(772,1134),(790,1135)],(728,1058,812,1156)),([(822,1168),(812,1172),(834,1160),(818,1184),(830,1172)],(796,1140,844,1198))]),
   'violet':('real-boug06','bougainvillea--06',(580,820,980,1150),[([(640,868),(632,886),(626,892)],(616,852,658,916)),([(664,896),(668,922),(690,914),(714,936)],(638,884,730,950)),([(756,964),(730,948),(758,936),(784,952),(780,976),(754,990),(730,974)],(718,920,802,1006)),([(800,996),(826,1024),(852,1022),(856,1056),(870,1048)],(786,984,892,1066)),([(904,1076),(912,1062),(898,1088),(920,1074),(914,1106)],(874,1050,938,1122))])}
OUT={'fuchsia':[(740,1010),(690,1060),(655,1010),(760,1150),(720,1120),(700,985),(790,1090),(850,1140),(845,1195)],'violet':[(700,880),(650,930),(800,930),(700,1000),(800,1060),(850,980),(880,1110),(940,1050),(610,860),(720,900)]}
sig=lambda m:1/(1+np.exp(-m))
def cutout(n):
    k,f,(x0,y0,x1,y1),L=J[n]; I=cv2.imread(f'q/orig/{f}.jpg'); H,W=I.shape[:2]; e=sam.embed(k,I); M=np.zeros((H,W),np.float32)
    for pts,b in L:
        best=None; neg=[p for p in OUT[n] if b[0]-40<p[0]<b[2]+40 and b[1]-40<p[1]<b[3]+40]
        for i in range(3):
            j,iou=sam.mask(e,[(x/W,y/H) for x,y in pts+neg],[1]*len(pts)+[0]*len(neg),box=(b[0]/W,b[1]/H,b[2]/W,b[3]/H),pick=i); s=sig(j); cover=np.mean([s[y,x]>.5 for x,y in pts]); area=(s>.5).sum()/((b[2]-b[0])*(b[3]-b[1])); sc=float(iou[i])*cover*(area<.95)
            if best is None or sc>best[0]: best=(sc,s,area,cover)
        print(n,b,round(best[0],2),round(best[2],2),round(best[3],2)); s=best[1].copy(); g=6; s[:b[1]-g]=0; s[b[3]+g:]=0; s[:,:b[0]-g]=0; s[:,b[2]+g:]=0; M=np.maximum(M,s)
    np.save(f'r25/real/{n}-sam.npy',M[y0:y1,x0:x1]); return I[y0:y1,x0:x1],M[y0:y1,x0:x1]
if __name__=='__main__':
    V=[]
    for n in J:
        I,M=cutout(n); cv2.imwrite(f'r25/real/{n}-i.png',I); a=np.clip((M-.3)/.4,0,1)[...,None]; o=(I*a+np.array([70,160,60])*(1-a)).astype(np.uint8); V.append(cv2.resize(np.hstack([I,o]),None,fx=1.7,fy=1.7,interpolation=cv2.INTER_CUBIC))
    w=max(v.shape[1] for v in V); cv2.imwrite('q/realcut.jpg',np.vstack([cv2.copyMakeBorder(v,0,6,0,w-v.shape[1],cv2.BORDER_CONSTANT) for v in V]),[1,90])
