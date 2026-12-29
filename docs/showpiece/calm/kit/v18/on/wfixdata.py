"""What is repaired on each bracelet on her (on/wfix.py). Places in cm of her photo."""
R={}
RED=(-30,62)  # orange and red reflections in the gold
ALL=[(11.,26.5),(18.6,26.5),(18.6,33.2),(11.,33.2)]
def recipe(*names):
    def w(f):
        for n in names: R[n]=f
        return f
    return w
@recipe('orb-cable-cuff')
def _(o):
    o.empty(); o.set(zoom=(.87,(12.35,27.6))); o.again('orb-cable-cuff',only=[(11.,26.6),(15.4,26.6),(14.2,29.6),(11.,29.6)]); o.set(zoom=(.87,(17.2,30.5))); o.again('orb-cable-cuff',only=[(15.4,26.6),(18.6,26.6),(18.6,32.),(13.,32.),(14.2,29.6)]); o.gone([(17.66,30.),(17.55,30.7),(17.32,31.3),(18.6,31.3),(18.6,30.)],soft=.03); o.gold(ALL,only=RED,k=.95)
@recipe('droplet-open-cuff','droplet-open-cuff~Silver')
def _(o):
    o.fresh('droplet-open-cuff')
    o.copy([(17.45,30.75),(17.9,30.75),(17.9,31.15),(17.45,31.15)],by=(-.3,-.06),under=True,behind=True)
    if '~' not in o.h: o.gold([(17.5,30.4),(18.4,30.4),(18.4,31.4),(17.2,31.4),(17.2,30.6)],rich=1.,dl=-9,gain=1.,soft=.12); o.gold([(11.3,27.),(18.4,27.),(18.4,31.6),(11.3,31.6)],only=RED,k=.75)
@recipe('baroque-bloom-cuff')
def _(o):
    o.empty(); o.set(zoom=(.81,(12.1,27.6))); o.again('baroque-bloom-cuff',grow=-.8,only=[(11.,26.6),(15.4,26.6),(14.95,28.2),(14.6,29.6),(14.,31.),(11.,31.)]); o.gone([(11.9,28.1),(12.5,28.1),(12.5,28.7),(11.9,28.7)])
    o.set(zoom=(.81,(17.2,30.9))); o.again('baroque-bloom-cuff',grow=-.8,only=[(16.4,26.6),(18.6,26.6),(18.6,33.),(14.4,33.),(15.2,30.6),(15.88,29.2)])
    o.gold(ALL,only=RED,k=1.,dl=3)
@recipe('triple-dawn-cuff')
def _(o):
    o.fresh('triple-dawn-cuff',polish={'pale':None}); o.gold(ALL,only=RED,k=1.)
    o.tone(ALL,[(0,2),(30,33),(60,59),(80,72),(92,78),(97,81),(100,86)],rich=1.,detail=1.4)
@recipe('baroque-shell-bracelet')
def _(o):
    o.empty(); o.set(zoom=(.68,(15.2,29.5))); o.again('baroque-shell-bracelet',grow=-1.2); o.C0,o.A0=o.C.copy(),o.A.copy()
    A_=[(13.35,27.8),(14.18,27.8),(14.25,28.4),(13.9,28.72),(13.3,28.6)]; B_=[(14.2,28.2),(15.12,28.2),(15.2,29.1),(14.8,29.25),(14.05,28.9)]
    o.copy(B_,to=(12.62,27.86),turn=150,s_=.92,under=True,behind=True); o.copy(A_,to=(11.98,27.84),turn=30,s_=.9,sx=.75,under=True,behind=True); o.copy(A_,to=(17.18,31.12),turn=70,s_=.98,sx=.72,along=0,under=True)
@recipe('heartbead-bracelet')
def _(o):
    o.empty(); g=o.round(v0=.35,drop=.55); px=137.; n='heartbead-bracelet'; B=[(490,635),(448,667),(402,692),(354,714),(311,726)]
    r=26.; sA=.62; sB=-1.42; p=.61
    S=[(sA+p*i,B[i%5]) for i in range(12) if sA+p*i<g.half] + [(sB-p*i,B[(i+2)%5]) for i in range(12) if sB-p*i>-g.half]
    for s_,c in sorted(S,key=lambda q:-abs(q[0])): pt,_a,th=g(s_); o.put(n,pt,px,c,area=[('o',c[0],c[1],r,r)],light=([0,30,60,100],[0,30+3,62,100]))
    A,_x,_t=g(.27); C,_x,_t=g(-1.10); import numpy as np
    d=C-A; ang=float(np.degrees(np.arctan2(d[1],d[0]))); mid=((516+603)/2,(611+500)/2); v=(-(603-516),500-611); turn=ang-float(np.degrees(np.arctan2(v[1],v[0]))); turn=(turn+180)%360-180
    print('turn',turn)
    o.put(n,(A+C)/2,px,mid,turn=turn,flip=True,area=[[(505,618),(503,600),(520,590),(515,560),(535,530),(545,525),(536,500),(545,482),(560,484),(575,515),(588,508),(590,494),(604,488),(612,500),(604,516),(592,528),(632,600),(622,614),(606,606),(596,600),(598,612),(588,628),(592,650),(646,640),(646,670),(626,722),(600,720),(540,690),(542,664),(562,652),(558,625),(560,612),(545,606),(530,612),(518,622)]])
@recipe('torsade-pearl-cuff')
def _(o): o.fresh('torsade-pearl-cuff'); o.gold([(11.,27.),(14.6,27.),(14.6,30.),(11.,30.)],only=RED,k=1.); o.gold([(17.1,29.),(18.6,29.),(18.6,30.8),(17.1,30.8)],only=RED,k=1.)
@recipe('open-heart-layered-bracelet')
def _(o):
    o.fresh('open-heart-layered-bracelet'); H_=[(16.05,30.4),(16.35,29.85),(16.75,29.95),(16.95,30.05),(17.12,30.3),(17.02,30.62),(16.7,31.),(16.35,31.22),(16.08,30.95)]
    o.gone([(11.8,27.35),(13.0,27.35),(13.32,27.55),(13.32,28.12),(13.12,28.2),(13.02,28.22),(12.98,28.42),(12.6,28.62),(12.0,28.62)],soft=.01); o.copy(H_,to=(12.74,28.02),turn=-6,sx=.86,at=(16.58,30.53),under=False); o.gold(ALL,only=RED,k=1.,dl=4)
@recipe('duo-link-bracelet')
def _(o):
    o.fresh('duo-link-bracelet'); o.gold([(16.6,30.7),(18.,30.7),(18.,32.6),(16.6,32.6)],only=RED,k=1.,dl=8); o.gold([(11.6,26.8),(13.3,26.8),(13.3,28.2),(11.6,28.2)],only=RED,k=1.,dl=4); o.gone([(16.6,31.60),(17.0,31.64),(17.3,31.56),(17.6,31.36),(18.,31.36),(18.,32.6),(16.6,32.6)],soft=.03)
@recipe('blush-station-bracelet')
def _(o):
    o.fresh('blush-station-bracelet'); o.gold([(11.2,27.6),(12.05,27.6),(12.05,29.4),(11.2,29.4)],only=(20,110),k=1.,dl=-6,rich=1.1); o.light([(17.2,30.95),(18.,30.95),(18.,32.4),(17.2,32.4)],dl=16,gain=1.15,soft=.12); o.light([(16.9,30.2),(17.6,30.2),(17.6,31.2),(16.9,31.2)],dl=5,soft=.1)
@recipe('silk-mesh-cuff','silk-mesh-cuff~Silver')
def _(o): o.fresh('silk-mesh-cuff')
# rows of equal stones, strung at their stated size from the studio photos (cuts st-...)
AQ=[(428,494.5),(477.8,501),(528.4,501.9),(578.1,495.5),(626.9,485.3)]; SO=[(444.2,468.1),(498,471.1),(548.9,471.1),(601.8,465.1),(651.6,457.1)]; MI=[(362.4,493),(429.2,502),(498,505)]; CL=[(422.2,598.6),(478.8,601),(535.4,600.5),(591.6,599),(647.3,593.3)]; CR=[(422.2,592.3),(477.8,597.6),(535.4,596.2),(591.6,594.2),(646.3,589.9)]; RU=[(370.5,587.8),(428.7,592.9),(492.7,594.4),(554.5,595.1),(619.3,587.8)]; EM=[(407.2,539.8),(556.1,546.2),(694.4,529.9)]
WAY=dict(v0=.27,drop=.6,lean=-.02); JO=dict(wire=.09,joint=(52,104,150))
def aqua(c):
    def f(o): o.empty(); o.row('st-aquarelle'+c,AQ,.325,202.,box=(25.6,36,29),off=(0,-4),**WAY,**JO)
    return f
for c_ in ('','~Lavender','~White','~Pink'): R['aquarelle-riviere-bracelet'+c_]=aqua(c_)
@recipe('sorbet-riviere-bracelet')
def _(o): o.empty(); o.row('st-sorbet',SO,.33,206.,gold=False,box=(26.4,36,29),off=(0,-4),order=[0,1,2,3,4,1,2,3],**WAY,**JO)
@recipe('midnight-riviere-bracelet')
def _(o): o.empty(); o.row('st-midnight',MI,.425,209.,box=(34.6,48,40),off=(0,-5),order=[1,2,0],**WAY,**JO)
def clas(n,S,**k):
    def f(o): o.empty(); o.row(n,S,.385,189.,box=(28.4,39,32),off=(0,-4),**WAY,**JO,**k)
    return f
R['riviere-classique-bracelet']=clas('st-crystal',CR)
for c_ in ('navy','amethyst','pink','rouge'): R[f'{c_}-riviere-classique-bracelet']=clas('st-'+c_,CL)
R['pink-riviere-classique-bracelet']=clas('st-pink',CL,polish={'stone':[-6,10,34]})
@recipe('fine-tennis-bracelet')
def _(o): o.empty(); o.row('fine-tennis-bracelet',[(435.1,865.7),(448.4,853.5),(461.3,842.8),(474.6,832.2),(487.8,822.3),(500.6,813.1)],.325,66.7,dirn=-38.,flip=True,rx=9.2,ry=10.5,**WAY,**JO)
@recipe('baguette-tennis-bracelet')
def _(o): o.empty(); o.row('st-ruby',RU,.343,234.,box=(31.6,62,52),off=(0,-6),**WAY,**JO)
@recipe('baguette-tennis-bracelet~Emerald')
def _(o): o.empty(); o.row('st-emerald',EM,.374,169.,box=(24.8,40,37),off=(0,-3),**WAY,**JO)
@recipe('baguette-tennis-bracelet~Crystal')
def _(o): o.empty(); o.row('st-bcrystal',[(406.7,401.7),(424,415),(446.9,430.4)],.31,63.,dirn=34.6,box=(9.8,24,24),**WAY,**JO)
import numpy as np
def vine(c):
    line=lambda x:400-72*(1-np.sqrt(np.clip(1-((x-497)/382)**2,.02,1)))
    def f(o):
        n='bougainvillea'+c; o.empty()
        o.put(n,(12.88,28.0),205.,(160,357),area=[[(118,296),(196,296),(212,340),(205,384),(196,420),(118,420)]],turn=6,sx=.86,gold=False); o.put(n,(16.99,30.24),205.,(846,362),area=[[(884,296),(806,296),(784,345),(800,384),(806,424),(884,424)]],turn=46,sx=.80,gold=False)
        o.ribbon(n,497,line,152.,r=2.5,v0=.25,drop=.5,lean=-.02,gold=False,area=[[(204,350),(212,362),(212,330),(786,330),(786,366),(796,372),(796,392),(786,480),(204,480)]])
    return f
for c_ in ('','~Violet','~Fuchsia'): R['bougainvillea-vine-bracelet'+c_]=vine(c_)
@recipe('marquise-station-bracelet')
def _(o):
    n='marquise-station'; o.empty(); o.put(n,(12.80,27.96),196.,(283,517),area=[[(248,488),(318,488),(326,526),(312,548),(248,548)]],turn=-8,sx=.9); o.put(n,(17.09,30.25),196.,(729,524),area=[[(766,488),(700,496),(690,540),(708,556),(766,556)]],turn=66,sx=.9)
    o.ribbon(n,500,lambda x:573-102*(1-np.sqrt(np.clip(1-((x-502)/259)**2,.02,1))),96.,r=2.66,v0=.27,drop=.55,lean=-.02,area=[[(316,500),(690,500),(698,560),(560,606),(440,606),(306,560)]])
# reddish ends, blots of shade, cut chunks
@recipe('molten-panel-bracelet')
def _(o): o.gold(ALL,only=RED,k=.9); o.gone([(17.7,31.1),(17.46,31.42),(17.2,31.7),(16.9,31.88),(16.6,31.92),(16.6,32.5),(17.9,32.5)],soft=.03)
@recipe('bold-nocturne-bracelet')
def _(o): o.gold(ALL,only=RED,k=1.,dl=3); o.tone([(11.5,26.9),(13.05,26.9),(12.9,27.9),(12.,28.6),(11.5,28.6)],[(0,0),(60,60),(85,78),(95,86),(100,92)],k=.9)
@recipe('confetti-carre-bracelet-silver')
def _(o): o.hue([(16.61,29.97),(17.0,30.17),(16.9,30.52),(16.5,30.34)],to=90,k=1.,chroma=1.25,soft=.02)
@recipe('pear-point-open-cuff')
def _(o): o.gold([(11.3,27.),(18.4,27.),(18.4,31.6),(11.3,31.6)],only=RED,k=1.,dl=6); o.calm([(12.4,27.7),(14.3,27.7),(14.3,29.2),(12.4,29.2)],k=.6,soft=.2); o.gone([(16.7,31.2),(17.03,31.22),(17.28,31.05),(17.7,31.05),(17.7,32.2),(16.7,32.2)],soft=.03)
@recipe('garnet-cable-cuff')
def _(o): o.light([(11.6,26.6),(12.75,26.6),(12.75,27.9),(11.6,27.9)],chroma=.35); o.silver([(16.33,30.02),(16.62,29.85),(17.2,30.1),(17.95,31.),(17.7,31.75),(17.1,31.4),(16.3,30.5)],k=.85,dl=3,soft=.05)
@recipe('pearl-link-bracelet')
def _(o): o.gold(ALL,only=RED,k=1.,dl=3)
@recipe('pearl-reverie-bracelet')
def _(o): o.gold([(16.4,30.),(18.,30.),(18.,32.),(16.4,32.)],rich=1.,k=.9,dl=14,gain=1.1); o.gold(ALL,only=RED,k=.9)
@recipe('riviere-of-light-bracelet')
def _(o): o.light([(16.5,30.6),(17.4,30.6),(17.4,32.2),(16.5,32.2)],dl=12,gain=1.1,chroma=.6,soft=.15); o.gone([(16.6,31.2),(16.95,31.24),(17.12,31.16),(17.6,31.16),(17.6,32.2),(16.6,32.2)],soft=.03)
@recipe('tile-stone-bangle')
def _(o): o.gold([(11.2,27.),(18.4,27.),(18.4,33.),(11.2,33.)],only=RED,k=1.,dl=6)
@recipe('lumiere-oval-bracelet','lumiere-solitaire-bracelet')
def _(o): o.gold(ALL,only=RED,k=1.,dl=4)
@recipe('clover-garland-bracelet~White')
def _(o): o.tint(ALL,lambda l:np.dstack([np.where(np.hypot(l[...,1],l[...,2])<9,np.clip((l[...,0]-60)*1.12+68,0,99),l[...,0]),l[...,1],l[...,2]]),0)
# bands at their stated width (taken off flat, laid again)
import wfixdata19; wfixdata19.fill(R)
import wfixdata20; wfixdata20.fill(R)
