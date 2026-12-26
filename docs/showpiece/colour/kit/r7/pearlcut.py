"""python3 r7/pearlcut.py [write]: the pearl necklace on her, cut out pearl by pearl from the 2048 photograph; its gold drawn by hand along what the photo shows."""
import sys, shutil, os; sys.path.insert(0,'py')
import numpy as np, cv2
from PIL import Image
im=Image.open('hi/full_pearl-legacy-necklace-worn.jpg').convert('RGB'); I=np.asarray(im); H,W=I.shape[:2]
at=lambda p:[(x/2+620,y/2+640) for x,y in p]                          # marked on r7/ck/worn-pearl.jpg
PEARLS=[[(225,120),(250,102),(268,106),(270,150),(262,190),(240,186),(222,165)],
 [(175,183),(225,176),(250,196),(236,235),(215,290),(150,312),(108,295),(97,262),(120,215)],
 [(118,310),(175,303),(215,340),(218,380),(195,440),(150,480),(105,478),(80,440),(68,385),(82,340)],
 [(140,480),(200,474),(245,512),(262,580),(240,645),(200,668),(150,668),(120,630),(106,565),(115,510)],
 [(212,650),(270,640),(310,660),(330,720),(325,770),(290,790),(262,822),(225,795),(190,745),(182,700)],
 [(300,780),(355,768),(410,790),(450,840),(472,900),(462,975),(435,1005),(395,990),(360,948),(300,915),(262,870),(262,830)],
 [(480,965),(520,952),(580,965),(615,1010),(625,1060),(600,1110),(525,1133),(480,1110),(450,1040),(455,1000)],
 [(800,1290),(830,1300),(870,1350),(903,1420),(880,1475),(800,1510),(760,1505),(715,1455),(695,1395),(720,1340),(750,1305)],
 [(1160,1060),(1135,1140),(1085,1165),(990,1170),(968,1130),(985,1070),(1030,1020),(1080,1006),(1130,1015)],
 [(1200,918),(1320,912),(1350,940),(1310,1040),(1240,1083),(1190,1070),(1162,1020),(1165,965)],
 [(1395,755),(1440,765),(1475,810),(1485,870),(1455,930),(1400,952),(1340,930),(1313,890),(1330,810),(1350,780)],
 [(1545,613),(1580,635),(1600,690),(1590,750),(1545,805),(1500,805),(1455,760),(1465,690),(1500,645)],
 [(1630,468),(1690,480),(1712,540),(1690,610),(1640,645),(1590,630),(1550,570),(1560,500)],
 [(1625,310),(1690,308),(1730,370),(1747,440),(1715,485),(1665,475),(1635,420),(1608,365)]]
BEADS=[(147,297,9),(147,468,11),(211,645,11),(448,987,14),(618,1087,15),(648,1108,24),(937,1163,23),(967,1153,12),(1160,1049,13),(1328,922,11),(1470,790,13),(1587,628,13),(1677,474,11),(776,1510,10)]
z=8; S=np.zeros((820*z//2,960*z//2),np.uint8); X0,Y0=600,620; S=np.zeros((820*4,960*4),np.uint8)
p4=lambda x,y:(int(round((x/2+620-X0)*4*16)),int(round((y/2+640-Y0)*4*16)))        # four times the photo, and sixteenths of that
r4=lambda r:int(round(r/2*4*16))
def ring(x,y,a,b,turn,wide): cv2.ellipse(S,p4(x,y),(r4(a-wide/2),r4(b-wide/2)),turn,0,360,255,max(1,int(round(wide/2*4))),cv2.LINE_AA,4)
for x,y,r in BEADS: cv2.circle(S,p4(x,y),r4(r),255,-1,cv2.LINE_AA,4)
ring(806,1204,70,69.5,0,18); cv2.line(S,p4(727,1133),p4(906,1254),255,int(round(22/2*4)),cv2.LINE_AA,4)          # the ring and its bar
ring(684,1137,24,14,32,8); ring(722,1155,20,13,30,8); ring(897,1176,20,19,0,10); ring(801,1262,9,14,0,7); cv2.line(S,p4(801,1272),p4(802,1294),255,int(round(8/2*4)),cv2.LINE_AA,4)
gold=np.zeros((H,W),np.float32); s=cv2.resize(cv2.GaussianBlur(S,(0,0),1.6),(960,820),interpolation=cv2.INTER_AREA).astype(np.float32)/255; gold[Y0:Y0+820,X0:X0+960]=s
B=cv2.cvtColor(I,cv2.COLOR_RGB2BGR); pearls=np.zeros((H,W),np.float32)
for P in PEARLS:
    q=np.array(at(P),np.float32); x0,y0=np.floor(q.min(0)-26).astype(int); x1,y1=np.ceil(q.max(0)+26).astype(int); m=np.zeros((y1-y0,x1-x0),np.uint8); cv2.fillPoly(m,[np.round(q-[x0,y0]).astype(np.int32)],1)
    k=lambda n:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*n+1,2*n+1)); g=np.full(m.shape,cv2.GC_BGD,np.uint8); g[cv2.dilate(m,k(6))>0]=cv2.GC_PR_BGD; g[m>0]=cv2.GC_PR_FGD; g[cv2.erode(m,k(8))>0]=cv2.GC_FGD
    bg,fg=np.zeros((1,65)),np.zeros((1,65)); cv2.grabCut(B[y0:y1,x0:x1].copy(),g,None,bg,fg,6,cv2.GC_INIT_WITH_MASK); r=np.isin(g,(1,3)).astype(np.uint8)
    r=cv2.morphologyEx(cv2.morphologyEx(r,cv2.MORPH_OPEN,k(4)),cv2.MORPH_CLOSE,k(4)); c,_=cv2.findContours(r,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); c=max(c,key=cv2.contourArea); r[:]=0; cv2.drawContours(r,[c],-1,1,-1)
    f=cv2.GaussianBlur(r.astype(np.float32),(0,0),2.2); f=np.clip((f-.5)*2.4+.36,0,1); pearls[y0:y1,x0:x1]=np.maximum(pearls[y0:y1,x0:x1],f)
M=np.maximum(gold,pearls); m8=(M*255).round().astype(np.uint8)
bgc=np.array([252,244,238],np.float32); v=(I*M[...,None]+bgc*(1-M[...,None])).astype(np.uint8); ys,xs=np.where(M>.05); print(xs.min(),ys.min(),xs.max(),ys.max())
Image.fromarray(v[640:1430,620:1530]).resize((1820,1580),Image.LANCZOS).save('r7/ck/pearlcut.jpg',quality=88)
if 'write' in sys.argv:
    t='cut/pearl-legacy-necklace-mask.png'; b='r7/before/pearl-legacy-necklace-mask.png'; os.path.exists(b) or shutil.copy(t,b); print(Image.open(t).size); Image.fromarray(m8).save(t)
