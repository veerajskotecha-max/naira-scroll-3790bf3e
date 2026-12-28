"""Pictures of the front of a piece, for the ruler, and close-ups that had lost something on white.  PYTHONPATH=py:../models:../all python3 on/fronts.py <name> ... -> on/fr/<name>.png (+ -a.png)
A piece is found by SAM from points set by hand (in dots of the full photo), its edge refined from the photo itself."""
import cv2,numpy as np,sys,os; sys.path[:0]=['../models','../all','on']; import sam
from scipy import ndimage as nd
os.makedirs('on/fr',exist_ok=True); sig=lambda m:1/(1+np.exp(-m)); sm=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); disk=lambda r:cv2.getStructuringElement(2,(2*r+1,)*2)
def seg(key,I,parts,box=None):
    """parts: [(points in, points out, box or None)] -> the likeliest mask that covers them all"""
    H,W=I.shape[:2]; e=sam.embed('front-'+key,I,3); M=np.zeros((H,W),np.float32)
    for pin,pout,b in parts:
        best=None
        for i in range(3):
            j,iou=sam.mask(e,[(x/W,y/H) for x,y in pin+pout],[1]*len(pin)+[0]*len(pout),box=None if b is None else (b[0]/W,b[1]/H,b[2]/W,b[3]/H),pick=i); s=sig(j); c=np.mean([s[int(y),int(x)]>.5 for x,y in pin]); o=np.mean([s[int(y),int(x)]>.5 for x,y in pout]) if pout else 0; sc=float(iou[i])*c*(1-o*.7)-(.3 if (s>.5).mean()>.6 else 0)
            if best is None or sc>best[0]: best=(sc,s,c,o)
        print(' ',key,pin[0],'fit',round(best[0],2),'covers',round(best[2],2),'outside',round(best[3],2)); M=np.maximum(M,best[1])
    return M
def refine(I,M,r=7,eps=1e-4):
    """the soft edge follows the photo"""
    g=cv2.cvtColor(I,cv2.COLOR_BGR2GRAY).astype(np.float32)/255; m=M.astype(np.float32); b=lambda x:cv2.blur(x,(2*r+1,)*2); mg,mm=b(g),b(m); a=(b(g*m)-mg*mm)/(b(g*g)-mg*mg+eps); k=mm-a*mg; q=b(a)*g+b(k); return np.where((M>.02)&(M<.98)|(np.abs(q-M)<.4),q,M).clip(0,1)
import white3
def put(name,I,a,crop,out,reach=50,gain=None,fade=None):
    """on white with its own near shadow, cut to the crop, `out` dots wide; fade=(left,top,right,bottom) in parts of the picture: there it goes out softly"""
    x0,y0,x1,y1=crop; m=80; X0,Y0,X1,Y1=max(0,x0-m),max(0,y0-m),min(I.shape[1],x1+m),min(I.shape[0],y1+m); o,_=white3.white(I[Y0:Y1,X0:X1],a[Y0:Y1,X0:X1].astype(np.float32),reach,gain); o=o[y0-Y0:y1-Y0,x0-X0:x1-X0]; aa=a[y0:y1,x0:x1]
    # beside the piece there is only its shadow: even, without the pits and the colour of the ground
    f=o.astype(np.float32); near=cv2.dilate((aa>.35).astype(np.uint8),disk(2)).astype(np.float32); b=cv2.GaussianBlur(cv2.medianBlur(o,9).astype(np.float32),(0,0),3.); g=b.mean(2,keepdims=True); b=g+(b-g)*.25; k=cv2.GaussianBlur(near,(0,0),1.2)[...,None]; o=(f*k+b*(1-k)).clip(0,255).astype(np.uint8)
    s=out/o.shape[1]; o=cv2.resize(o,(out,round(o.shape[0]*s)),interpolation=cv2.INTER_AREA if s<1 else cv2.INTER_CUBIC); aa=cv2.resize(aa.astype(np.float32),(o.shape[1],o.shape[0]),interpolation=cv2.INTER_AREA)
    if s<1: f=o.astype(np.float32); o=np.clip(f+.35*(f-cv2.GaussianBlur(f,(0,0),1.)),0,255)
    if fade:
        h,w=o.shape[:2]; k=np.ones((h,w),np.float32); u=np.linspace(0,1,w,dtype=np.float32); v=np.linspace(0,1,h,dtype=np.float32)[:,None]
        if fade[0]: k=k*sm(u,0,fade[0])
        if fade[2]: k=k*sm(1-u,0,fade[2])
        if fade[1]: k=k*sm(v,0,fade[1])
        if fade[3]: k=k*sm(1-v,0,fade[3])
        o=o*k[...,None]+255*(1-k[...,None])
    o=np.clip(o,0,255).round().astype(np.uint8); cv2.imwrite(f'on/fr/{name}.png',o); cv2.imwrite(f'on/fr/{name}-a.png',(aa*255).astype(np.uint8)); print(name,o.shape[1::-1]); return o
def teardrop():
    I=cv2.imread('on/full/teardrop-lariat~3.jpg'); x0,y0,x1,y1=450,250,1650,1850; C=I[y0:y1,x0:x1]; p=lambda *L:[(x-x0,y-y0) for x,y in L]
    B=[(713,1217),(730,1105),(752,988),(818,902),(893,868),(966,840),(1040,815),(1109,790),(1178,758),(1248,732),(1390,688),(1445,672),(1515,660),(1585,632)]
    parts=[(p((650,1450),(700,1600),(790,1500),(760,1350)),p((560,1300),(870,1500),(900,1300),(540,1700)),(555-x0,1255-y0,830-x0,1722-y0))]
    for x,y in B: parts.append((p((x,y),(x+14,y+14)),[],(x-54-x0,y-54-y0,x+54-x0,y+54-y0)))
    parts+=[(p((1150,660),(1230,655),(1300,650)),p((1100,600),(1200,830)),(1085-x0,615-y0,1350-x0,770-y0)),(p((1230,610),(1290,570),(1360,530),(1440,480),(1520,420)),p((1300,480),(1450,560)),(1190-x0,360-y0,1580-x0,650-y0)),(p((1085,720),),[],(1045-x0,690-y0,1110-x0,750-y0)),(p((735,1045),),[],(715-x0,1025-y0,757-x0,1065-y0)),(p((722,1160),),[],(702-x0,1142-y0,742-x0,1182-y0)),(p((782,930),),[],(765-x0,905-y0,805-x0,955-y0))]
    M=seg('teardrop-lariat~3',C,parts); a=refine(C,M); return put('teardrop-lariat',C,a,(540-x0,470-y0,1560-x0,1760-y0),900,60,fade=(0,.0,.34,0))
def old(h,r,i):
    """the outline made earlier, at the full size of the photo"""
    I=cv2.imread(f'on/full/{h}~{i}.jpg'); a=white3.alpha(h,r,I.shape[:2])
    if a.shape!=I.shape[:2]: a=cv2.resize(a,I.shape[1::-1],interpolation=cv2.INTER_CUBIC).clip(0,1)
    return I,a
def nocturne():
    I=cv2.imread('on/full/bold-nocturne-chain~3.jpg'); a=cv2.imread('../all/w/bold-nocturne-chain-w-a.png',0); a=cv2.resize(a,I.shape[1::-1],interpolation=cv2.INTER_CUBIC).astype(np.float32).clip(0,255)/255; a=refine(I,a,5)
    # what one sees through the links is the ground
    x0,y0,x1,y1=640,1560,1424,1990; C=I[y0:y1,x0:x1]; p=lambda *L:[(x-x0,y-y0) for x,y in L]
    H=[(p((1030,1835),(1000,1860),(1070,1865),(1000,1830)),p((1030,1800),(1030,1890),(960,1830),(1090,1830)),(950-x0,1812-y0,1118-x0,1882-y0)),(p((870,1800),(892,1815),(895,1832),(862,1815)),p((880,1770),(870,1840),(925,1830)),(843-x0,1776-y0,912-x0,1848-y0)),(p((765,1765),(785,1785),(752,1762)),p((770,1735),(760,1800),(805,1790)),(738-x0,1730-y0,800-x0,1802-y0)),(p((1150,1800),(1180,1785),(1203,1795),(1170,1818)),p((1180,1760),(1200,1830),(1130,1830)),(1140-x0,1768-y0,1216-x0,1844-y0)),(p((1290,1750),(1312,1738),(1275,1778),(1300,1785)),p((1290,1720),(1300,1815),(1330,1790)),(1262-x0,1722-y0,1345-x0,1806-y0))]
    h=seg('nocturne-holes',C,H); h=refine(C,h,4); a[y0:y1,x0:x1]*=1-np.clip((h-.25)/.5,0,1); return put('bold-nocturne-chain',I,a,(700,1600,1364,1970),900,46,fade=(.2,0,.2,0))
def duo(): I,a=old('duo-link-necklace','w',0); a=refine(I,a,5); return put('duo-link-necklace',I,a,(740,1430,1400,1800),900,40,fade=(.2,0,.2,0))
def pearl(C,c,r,edge=.06,calm=.45,rim=.12,up=1.03):
    """a pearl that would be lost on white: a round of its own, its colours calmer, a little darker towards its edge as pearls are on white"""
    h,w=C.shape[:2]; y,x=np.mgrid[:h,:w].astype(np.float32); d=np.hypot((x-c[0])/r[0],(y-c[1])/r[1]); a=1-sm(d,1-edge,1+edge); F=C.astype(np.float32); g=F.mean(2,keepdims=True); P=(g+(F-g)*calm)*up; P*=(1-rim*sm(d,.72,1.)[...,None]); return P.clip(0,255),a
def lariat():
    I=cv2.imread('on/full/baroque-pearl-lariat~1.jpg'); x0,y0,x1,y1=300,400,1600,1986; C=I[y0:y1,x0:x1].copy(); p=lambda *L:[(x-x0,y-y0) for x,y in L]; b=lambda q:(q[0]-x0,q[1]-y0,q[2]-x0,q[3]-y0)
    parts=[(p((650,880),(900,612),(1125,800),(900,1010),(720,1020),(1010,960)),p((790,740),(900,910),(1020,690),(1250,900),(520,800)),b((600,588,1162,1060))),
      (p((760,862),(830,825),(725,898)),p((800,730),(850,920)),b((682,772,888,945))),(p((1060,765),),p((1060,700),(1060,830)),b((1036,732,1106,798))),(p((960,790),(930,760),(990,840)),p((860,700),(960,910)),b((878,708,1045,880))),
      (p((622,1012),(577,1100),(562,1200),(560,1285)),p((500,1100),(660,1150)),b((530,958,682,1322))),(p((560,1370),(555,1400)),p((490,1370),(640,1370)),b((516,1296,602,1442))),(p((520,1490),(598,1480),(555,1537),(566,1455)),p((556,1492),),b((506,1432,606,1546))),
      (p((1300,700),(1450,650),(1200,735),(1560,605)),p((1300,780),(1400,600)),b((1148,566,1600,776))),(p((1330,556),(1290,585),(1385,520)),p((1330,640),(1250,500)),b((1236,482,1422,640))),(p((1172,612),(1200,582),(1235,578)),p((1210,625),),b((1158,566,1262,672))),(p((1138,655),(1180,682),(1195,645)),p((1160,655),),b((1118,618,1210,700))),(p((1450,502),(1520,475),(1570,455)),p((1500,560),(1480,420)),b((1395,420,1600,545)))]
    M=seg('baroque-lariat',C,parts); a=refine(C,M,4); a=np.clip((a-.42)/.3,0,1); c=(540-x0,1655-y0); r=(148,156); P,q=pearl(C,c,r,.09); front=np.clip((a-.3)/.5,0,1)
    m=80; o,_=white3.white(C,np.maximum(a,0).astype(np.float32),64); o=o.astype(np.float32); near=cv2.GaussianBlur(cv2.dilate((a>.35).astype(np.uint8),disk(2)).astype(np.float32),(0,0),1.2)[...,None]; g=cv2.GaussianBlur(cv2.medianBlur(o.astype(np.uint8),9).astype(np.float32),(0,0),3.); n=g.mean(2,keepdims=True); g=n+(g-n)*.25; o=o*near+g*(1-near)
    # the shadow of the big pearl: soft, below it and to the right
    h,w=q.shape; y,x=np.mgrid[:h,:w].astype(np.float32); sh=np.clip(1-np.hypot((x-c[0]-22)/(r[0]*1.16),(y-c[1]-30)/(r[1]*1.12)),0,1); o*=1-.17*sm(sh,0,.34)[...,None]; o=o*(1-(q*(1-front))[...,None])+P*(q*(1-front))[...,None]
    f=o[60:1530,40:1300]; cv2.imwrite('on/fr/baroque-pearl-lariat.png',f.clip(0,255).astype(np.uint8)); print(f.shape)
def straight():
    """the lariat as it hangs, ring and drop, from the photo on light grey"""
    I=cv2.imread('on/full/baroque-pearl-lariat~4.jpg'); x0,y0,x1,y1,k=400,520,740,1345,4; C=cv2.resize(I[y0:y1,x0:x1],None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC); p=lambda *L:[((x-x0)*k,(y-y0)*k) for x,y in L]; b=lambda q:tuple((v-(x0 if i%2==0 else y0))*k for i,v in enumerate(q))
    big=[(p((560,1230),(520,1250),(575,1200),(560,1185)),p((560,1320),(620,1230),(480,1230),(544,1150)),b((490,1165,601,1300)))]
    parts=[(p((500,790),(625,700),(560,655),(600,780)),p((565,765),(690,700),(560,860)),b((492,646,633,838))),(p((565,715),(555,735)),p((570,760),),b((539,684,596,748))),(p((515,715),(525,760),(533,792)),p((560,770),),b((500,690,546,806))),
      (p((450,592),(480,652),(497,690)),p((470,700),(500,600)),b((432,560,514,714))),(p((541,850),(541,950),(543,1020)),p((520,940),(565,940)),b((531,828,554,1042))),(p((547,1060),(547,1085)),p((575,1070),),b((533,1034,563,1106))),
      (p((546,1112),(534,1118),(559,1118)),p((546,1090),(546,1120)),b((531,1098,561,1134))),(p((526,1142),(564,1142),(545,1165)),p((545,1145),),b((522,1126,567,1172))),(p((630,570),(620,600),(633,545)),p((600,560),(650,600)),b((608,540,650,620))),(p((600,628),(618,612),(611,640)),p((609,625),),b((597,602,625,662)))]
    B=refine(C,seg('lariat-straight',C,big),9); M=seg('lariat-straight',C,parts); a=refine(C,M,7); a=np.clip((a-.35)/.4,0,1); B=np.clip((B-.3)/.4,0,1)
    l,_=nd.label(B>.3); B*=cv2.GaussianBlur((cv2.dilate((l==l[int((1230-y0)*k),int((560-x0)*k)]).astype(np.uint8),disk(4))).astype(np.float32),(0,0),1.5); l,n=nd.label(a>.3); z=nd.sum(np.ones_like(l),l,range(1,n+1)); a*=cv2.dilate(np.isin(l,1+np.flatnonzero(z>900)).astype(np.uint8),disk(4))
    F=C.astype(np.float32); w=np.maximum(a,B); bg=(w<.02).astype(np.float32); bg=cv2.erode(bg,disk(14)); G=cv2.GaussianBlur(F*bg[...,None],(0,0),120)/(cv2.GaussianBlur(bg,(0,0),120)[...,None]+1e-4); N=(F/np.maximum(G,1)*255).clip(0,255); g=N.mean(2,keepdims=True)
    d=cv2.distanceTransform((B>.5).astype(np.uint8),2,5); P=(g+(N-g)*.8)*.985; P*=(1-.15*(1-sm(d,0,62))[...,None]); P=P.clip(0,255)
    # the small pearl in the ring keeps its own edge; what is ground is white, with a breath of shadow under the drop
    o=255*(1-a[...,None])+N*a[...,None]; o=o*(1-(B*(1-a))[...,None])+P*(B*(1-a))[...,None]; o=o[int((560-y0)*k):int((1312-y0)*k),int((436-x0)*k):int((666-x0)*k)]; h,ww=o.shape[:2]; v=np.linspace(0,1,h,dtype=np.float32)[:,None]; q=sm(v,0,.09)[...,None]; o=o*q+255*(1-q); o=cv2.resize(o,(560,round(560*h/ww)),interpolation=cv2.INTER_AREA).clip(0,255); cv2.imwrite('on/fr/baroque-pearl-lariat-straight.png',o.round().astype(np.uint8)); print(o.shape,'cm wide',(666-436)/100)
if __name__=='__main__':
    for n in sys.argv[1:]: globals()[n]()
