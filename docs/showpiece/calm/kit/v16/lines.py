"""The middle line of each bracelet's band in her photo (dots of the shop's photo), from points marked by hand. python: line(h) -> points; `make` writes r25/lines.json from the marks on the first sheets"""
import sys,json; sys.path[:0]=['w1','py','.','set','r25']
import numpy as np
A=open('r25/A.txt').read().split(); B=open('r25/B.txt').read().split()
CARRE='amethyst-carre-bracelet blush-carre-bracelet champagne-carre-bracelet confetti-carre-bracelet confetti-carre-bracelet-silver lilac-carre-bracelet noir-carre-bracelet sapphire-carre-bracelet'.split()
CLASS='amethyst-riviere-classique-bracelet navy-riviere-classique-bracelet pink-riviere-classique-bracelet rouge-riviere-classique-bracelet'.split()
# marked on the sheets of the bands laid out flat (their own dots; y from the top of the piece's strip)
SHEET={
'blush-carre-bracelet':(1850,[(28,1985),(166,1988),(396,1983),(532,1979),(677,1976),(830,1976),(976,1980),(1115,1992),(1234,2007),(1327,2022),(1380,2032)]),
'amethyst-filament-bracelet-silver':(363,[(25,478),(130,468),(400,455),(585,458),(780,455),(900,458),(1040,470),(1150,478),(1250,483),(1330,490),(1385,510)]),
'amethyst-riviere-bracelet':(605,[(35,765),(160,758),(290,757),(440,755),(610,755),(790,755),(980,752),(1175,750),(1360,752)]),
'aquarelle-riviere-bracelet':(1222,[(30,1310),(160,1308),(310,1308),(490,1310),(685,1310),(890,1310),(1090,1308),(1200,1300),(1300,1290),(1390,1283)]),
'baguette-tennis-bracelet':(1448,[(25,1625),(130,1620),(310,1620),(510,1615),(620,1615),(740,1615),(860,1620),(970,1630),(1080,1640),(1180,1655),(1280,1672),(1370,1690)]),
'crystal-filament-bracelet-rose-tone':(2161+1056,[(30,2161+1165),(135,2161+1152),(210,2161+1150),(295,2161+1152),(390,2161+1145),(590,2161+1140),(785,2161+1142),(890,2161+1148),(990,2161+1157),(1080,2161+1165),(1170,2161+1175),(1255,2161+1180),(1335,2161+1190),(1385,2161+1215)]),
'crystal-riviere-bracelet':(1540,[(30,1650),(115,1648),(215,1646),(330,1645),(455,1645),(585,1645),(720,1646),(850,1646),(975,1648),(1090,1647),(1205,1645),(1290,1645),(1365,1655)]),
'fine-tennis-bracelet':(1812,[(45,1965),(85,1910),(170,1895),(255,1892),(335,1893),(430,1898),(525,1900),(620,1900),(725,1900),(825,1900),(925,1903),(1020,1900),(1100,1900),(1175,1890),(1250,1898),(1310,1920),(1375,1970)]),
'navy-ovale-bracelet':(1206,[(30,1405),(115,1400),(215,1398),(340,1393),(490,1380),(650,1375),(820,1372),(990,1370),(1157,1372),(1320,1368)]),
'noir-filament-bracelet-silver':(26,[(15,135),(100,125),(170,124),(245,122),(325,120),(415,118),(590,118),(765,118),(865,118),(965,117),(1060,117),(1150,112),(1235,110),(1310,112),(1370,130)]),
'noir-riviere-bracelet-silver':(260,[(25,480),(65,465),(160,450),(275,438),(415,420),(575,405),(745,405),(925,405),(1100,412),(1270,405),(1395,380)]),
'riviere-eternal-bracelet':(1021,[(115,1125),(185,1100),(235,1120),(310,1140),(395,1148),(485,1122),(665,1095),(840,1118),(930,1155),(1015,1190),(1100,1207),(1200,1195),(1280,1175),(1345,1165)]),
'rouge-filament-bracelet':(1592,[(20,1685),(90,1685),(180,1682),(280,1682),(385,1682),(590,1682),(785,1682),(905,1682),(1025,1682),(1140,1682),(1240,1680),(1330,1682),(1385,1695)]),
'rouge-ovale-bracelet':(1830,[(40,2040),(120,2035),(225,2032),(355,2020),(510,2010),(680,2000),(855,2000),(1035,2002),(1215,2005),(1360,2010)]),
'rouge-riviere-bracelet':(241,[(35,395),(160,393),(295,392),(447,390),(615,388),(797,388),(987,388),(1178,388),(1365,388)]),
'sorbet-riviere-bracelet':(1186,[(35,1345),(140,1342),(235,1340),(365,1338),(512,1335),(672,1335),(845,1333),(1025,1330),(1210,1328),(1365,1325)]),
'verdant-filament-bracelet':(1546,[(20,1655),(85,1640),(175,1645),(267,1645),(380,1640),(580,1640),(775,1640),(885,1645),(990,1650),(1098,1662),(1203,1670),(1285,1675),(1350,1690),(1390,1715)]),
'vert-riviere-bracelet':(193,[(35,350),(160,345),(290,343),(435,343),(602,343),(782,342),(970,342),(1157,342),(1335,342)])}
PHOTO={
'riviere-classique-bracelet':[(401,775),(408.9,770.5),(418.4,780),(428,790.5),(437.5,800.6),(447.7,812.4),(457.9,825.2),(469.4,839),(480.6,852.8),(491.4,867.2),(502.9,881.6),(512.8,895.7),(521.7,908.5),(528.3,919.3),(532.2,930.5),(527,943.6)],
'riviere-of-light-bracelet':[(458.9,794.7),(468.8,787),(478.6,787),(491,795.7),(502.6,802),(514,811),(525.7,821),(538.8,831.6),(551.6,842.4),(564.8,853.3),(577.3,864.8),(591.8,878.3),(603,891.8),(612.8,906.6),(621,920.4),(626,932.9),(629.3,946),(629.3,960.9),(626,974),(616.8,987)],
'lumiere-solitaire-bracelet':[(386,742),(397,750),(415.5,761),(436,776),(456.6,791),(488,816),(520,843),(543,860),(563,877),(580,891),(592,902)],
'midnight-riviere-bracelet':[(421.4,744.6),(425.3,726.4),(434.5,716.5),(447,714.9),(463.5,719),(480.6,728),(502,738),(522.7,750),(543.8,762.7),(564.5,775.9),(585.2,790.8),(598,808),(602,822),(601,840),(597,856),(592,872),(583,887),(572,898)],
**{c:[(402.3,773),(410.5,770.4),(420.4,780.6),(429,790.8),(438.8,801.6),(451.6,816),(466,832.6),(479.3,850),(491.8,865.8),(503,881.6),(512.5,896.4),(521.4,909.5),(529.6,923.3),(534,931.6)] for c in CLASS},
'tile-stone-bangle':[(469,731),(477,714.5),(493.8,704),(511.8,704.6),(534.9,712.2),(557.9,722.7),(581,735.9),(604,752.3),(624.7,772),(645,793.4),(660,816.4),(668.8,837.8),(673.7,856)],
'prism-riviere-bracelet':[(408,772),(405,755),(411,738),(425,729),(442,728),(481,738),(535,762),(582,793),(622,830),(656,866),(671,892),(668,918),(652,940)],
'clover-garland-bracelet':[(380,814),(402,826),(424,841),(446,857),(477,871),(506,885),(530,899),(553,914),(573,924),(588,936)],
'marquise-station-bracelet':[(402,764),(420,780),(450,816),(465,834),(483,855),(516,898),(529,917),(538,940)]}
from scipy.interpolate import splprep,splev
from scipy.spatial import cKDTree
class Line:
    """like set/band.py's Band, from points"""
    def __init__(s,P,half,Z=2,room=400,smooth=1.):
        P=np.array(P,float)*Z; tck,_=splprep(P.T,s=len(P)*(smooth*Z)**2,k=3); q=np.stack(splev(np.linspace(0,1,4000),tck),1); L=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(q,axis=0).T))]); n=int(L[-1]); q=np.stack([np.interp(np.arange(n+1),L,q[:,k]) for k in (0,1)],1)
        a=q[0]-q[6]; b=q[-1]-q[-7]; a/=np.hypot(*a); b/=np.hypot(*b); q=np.vstack([q[0]+a*np.arange(room,0,-1)[:,None],q,q[-1]+b*np.arange(1,room+1)[:,None]]); s.line=q; s.u=np.arange(len(q))-room-n/2.; t=np.gradient(q,axis=0); t/=np.hypot(*t.T)[:,None]; s.t=t; s.n=np.stack([-t[:,1],t[:,0]],1); s.half=float(half); s.from_,s.to=-n/2.,n/2.; s.tree=cKDTree(q)
    from band import Band as _B
    uv=_B.uv; xy=_B.xy; strip=_B.strip
if __name__=='__main__':
    from strips import band; O={}
    def conv(h,y0,P):
        I,m,b=band(h); k=1400/(b.to-b.from_+20); s,U=b.strip(I[:4,:4],k=k,over=1.9,room=10); c=s.shape[0]/2; x=np.array([p[0] for p in P]); y=np.array([p[1]-y0 for p in P]); u=U[0]+x/k; v=(y-c)/k; X,Y=b.xy(u[None],v[None]); return [[round(float(a)/2,1),round(float(d)/2,1)] for a,d in zip(X[0],Y[0])]
    for h,(y,P) in SHEET.items(): O[h]=conv(h,y,P)
    for h in CARRE: O[h]=O['blush-carre-bracelet']
    O['crystal-filament-bracelet-silver']=O['crystal-filament-bracelet-rose-tone']; O['verdant-ovale-bracelet']=O['navy-ovale-bracelet']
    for h,P in PHOTO.items():
        if P: O[h]=[list(p) for p in P]
    json.dump(O,open('r25/lines.json','w')); print(len(O))
