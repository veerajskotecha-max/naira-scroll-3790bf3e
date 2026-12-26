"""The bead bracelet with the heart, every bead by itself; the pearls at the side of the square huggies.  python3 beads.py -> cut/hand, e2/"""
import cv2,numpy as np, outline as T; W=T.W; S8=8
def canvas(w,h): return np.zeros((h*S8,w*S8),np.uint8)
def ring(m,x,y,r,v=255,ry=None): cv2.ellipse(m,(int(x*S8*16),int(y*S8*16)),(int(r*S8*16),int((ry or r)*S8*16)),0,0,360,v,-1,cv2.LINE_AA,4)
def poly(m,P,v=255,smooth=True): cv2.fillPoly(m,[np.round((T.curve(P) if smooth else np.array(P,float))*16*S8).astype(np.int32)],v,cv2.LINE_AA,4)
small=lambda m,w,h: cv2.GaussianBlur(cv2.resize(m,(w,h),interpolation=cv2.INTER_AREA),(0,0),.7).astype(np.float32)/255
def out(h,r,I,a,reach): o,_=T.white(I,a,reach); cv2.imwrite(f'e2/{h}-{r}.png',o); cv2.imwrite(f'e2/{h}-{r}-a.png',(np.clip(a,0,1)*255).astype(np.uint8))
def heart():
    I=cv2.imread(W.S+'stones/all/heartbead-bracelet__5.jpg'); h,w=I.shape[:2]; m=canvas(w,h); q=lambda P: [(x/3+276,y/3+314) for x,y in P]
    for x,y,r in [(162,627,73),(120,540,69),(118,468,69),(127,391,65),(173,323,66),(236,267,66),(313,214,66),(413,173,66),(522,137,65),(640,128,65),(766,121,66),(887,128,66),(1004,156,66),(1107,198,68),(1200,243,67),(1268,302,68),(1314,366,67),(1334,446,70),(1315,519,70),(1271,589,70),(1198,655,72),(1110,713,71),(996,760,72),(876,798,73),(742,830,75),(614,876,42),(217,732,42),(186,680,22),(575,118,16),(702,112,12),(815,114,12),(933,130,12),(1040,163,12)]: ring(m,x/3+276,y/3+314,r/3)
    poly(m,q([(640,842),(660,838),(690,835),(690,862),(660,870),(645,880)]),smooth=False)
    g=canvas(w,h); ring(g,322/3+276,968/3+314,146/3,ry=156/3); poly(g,q([(330,856),(375,882),(410,930),(424,985),(412,1040),(380,1076),(330,1084),(280,1068),(240,1032),(222,990),(222,930),(245,885),(285,862)]),0)
    poly(g,q([(88,1108),(97,1122),(112,1130),(128,1124),(250,962),(411,748),(413,737),(386,716),(374,719),(230,915),(90,1096)]),smooth=False)
    poly(g,q([(166,1235),(172,1195),(195,1168),(235,1160),(262,1168),(275,1185),(300,1208),(325,1210),(350,1194),(385,1195),(420,1215),(440,1250),(443,1300),(425,1350),(385,1385),(340,1420),(305,1433),(275,1420),(250,1385),(205,1330),(178,1285)]))
    L=cv2.cvtColor(cv2.GaussianBlur(I,(0,0),.6).astype(np.float32)/255,cv2.COLOR_BGR2LAB); c=np.clip((np.hypot(L[...,1],L[...,2])-30)/12,0,1); z=np.zeros((h,w),np.uint8)
    for x0,y0,x1,y1 in [(205,745,300,960),(262,1055,352,1225),(405,858,585,955)]: z[int(y0/3+314):int(y1/3+314),int(x0/3+276):int(x1/3+276)]=1
    out('heartbead-bracelet','w',I,np.maximum(np.maximum(small(m,w,h),small(g,w,h)),c*z),50)
def square():
    I=cv2.imread(W.S+'stones/all/petite-square-huggies__1.jpg'); h,w=I.shape[:2]; m=canvas(w,h); ring(m,257.5,549,15); ring(m,256.5,657,12,ry=13); a=W.alpha('petite-square-huggies','w',(h,w)); a=np.clip((W.solid(a)-.32)/.5,0,1).astype(np.float32); out('petite-square-huggies','w',I,np.maximum(a,small(m,w,h)),40)
if __name__=="__main__": heart(); square()
