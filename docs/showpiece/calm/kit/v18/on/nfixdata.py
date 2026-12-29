"""Recipes for on/nfix.py: places on her in cm of her photo, places in the shop's photos in thousandths of their width."""
import numpy as np
from nfix import Neck,Tape,way,through,N
R={}
def recipe(f): R[f.__name__.replace('_','-')]=lambda n:f(n).end(); return f
def ends(h,yl=None):
    "where the pendant hangs and where its two ends lie on her: as on/neck.py has it"
    d=N.D[h]; yl=yl or d.get('ylow') or N.Y[d['y']]; x0=float(np.interp(yl,[19.8,21.5,22.9,27],[11.,10.3,10.05,10.])); hx,hy=d['hang']; return x0,yl,[(x0+(p[0]-hx)/d['k'],yl+(p[1]-hy)/d['k']) for p in (d['LR'][0][-1],d['LR'][1][0])]
def at(path,s): q,t=path; i=int(np.clip(round(s/.01),0,len(q)-1)); return float(q[i,0]),float(q[i,1])
CR=dict(clear=.75)
@recipe
def bow_pear_drop_necklace(n): # bow 10 mm wide, 15 mm tall in all
    x,y=10.09,22.6; A=Tape('bow-pear-drop-necklace~1',[(188,62),(208,95),(235,140),(265,190),(300,240),(330,285),(352,320)],205,.09,period=.20); B=Tape('bow-pear-drop-necklace~1',[(652,318),(680,280),(715,222),(745,170),(775,118),(800,72)],205,.09,period=.20)
    L,Q=way(yl=y-.18,EL=(x-.47,y-.13),ER=(x+.47,y-.15)); n.chain(A,L); n.chain(B,Q); return n.put('n-bow',(x,y),270,(502,395),clear=.7,turn=-1)
@recipe
def charm_box_chain(n): # 50 cm, chain 2.5 mm, charm 10 mm
    x,y=10.05,26.35; P=[(566,744),(596,724),(626,690),(640,650),(647,600),(648,550),(640,500),(628,450),(620,400),(621,350),(636,300),(668,256),(706,214),(745,172),(780,128),(806,80),(820,30)]; A=Tape('charm-box-chain~4',P[2:9],100,.155,period=.30,chroma=(22,32),solid=.085,ends=(.25,2.75),see='q/tape-box.jpg')
    L,Q=way(yl=y,EL=(x-.40,y-.05),ER=(x+.42,y-.02)); n.chain(A,L,flip=True); n.chain(A,Q); return n.put('n-barrel',(x,y+.10),100,(450,728),turn=-12,gold=(70.,40.),out=[[(380,670),(392.5,670),(391,712),(380,712)],[(508,716),(530,716),(530,760),(511,760)]])
@recipe
def first_light_set(n): # 42 cm, chain 1 mm, stone 5.8 mm
    x,y=10.09,22.6; A=Tape('first-light-set~0',[(224,505),(232,535),(262,570),(300,597),(340,617),(380,636),(420,652),(460,665),(500,674),(530,678)],115,.075,period=.16,see='q/tape-first.jpg')
    L,Q=way(yl=y,EL=(x-.24,y-.03),ER=(x+.24,y-.05)); n.chain(A,L); n.chain(A,Q); return n.put('n-stud',(x,y+.12),118,(436,472),area=('o',436.5,473,39,40),clear=.75)
@recipe
def round_solitaire_pendant(n): # stone 8.5 mm
    n=Neck(n.h); x,y,E=ends(n.h); A=Tape('round-solitaire-pendant~1',[(392,372),(402,395),(414,420),(426,446),(441,472),(458,492),(474,504)],165,.10,period=.30,see='q/tape-rope.jpg')
    L,Q=way(yl=y,EL=(x-.10,y-.03),ER=(x+.10,y-.05)); n.chain(A,L); n.chain(A,Q,flip=True); return n.put('n-round',(x,y-.04),165,(502,494),clear=.75)
@recipe
def prism_pear_drop_necklace(n): # 12 mm, chain links 1.2 mm
    x,y=10.09,22.6; A=Tape('prism-pear-drop-necklace~1',[(228,40),(250,70),(277,105),(305,140),(333,175),(362,213),(390,250),(417,287),(445,322),(462,342)],203,.085,period=.20,see='q/tape-prism.jpg'); B=Tape('prism-pear-drop-necklace~1',[(531,338),(551,308),(580,268),(610,226),(637,190),(663,152),(690,115),(716,80),(732,62)],203,.085,period=.20)
    L,Q=way(yl=y-.05,EL=(x-.10,y-.02),ER=(x+.10,y-.04)); n.chain(A,L); n.chain(B,Q); return n.put('n-prism',(x,y-.08),203,(501,340),gold=(71.,37.))
@recipe
def seven_stone_station_necklace(n):
    n=Neck(n.h,old=True); S=[(8.25,20.45,'n-bezel1',(400,652),30.5,-52),(8.665,21.41,'n-claw2',(349.4,547.7),28.5,-25),(9.287,22.25,'n-bezel2',(604.9,652),30.5,20),(10.30,22.64,'n-claw1',(502.9,716.6),29.5,0),(11.32,22.36,'n-bezel3',(320.3,437),29.,0),(12.29,21.885,'n-claw2',(349.4,547.7),28.5,28),(13.15,21.34,'n-bezel2',(604.9,652),30.5,30)]
    CL={'n-claw1':[(503,716.5),(479.5,703.5),(526.5,703.5),(503.5,745.5)],'n-claw2':[(349.4,547.7),(349.5,526),(326.5,561.5),(372.5,561)]}
    for x,y,c,p,r,t in S:
        if 'bezel' in c: n.put(c,(x,y),120,p,area=[('o',p[0],p[1],r,r)],clear=.75,shade=None)
        else: q=CL[c]; n.put(c,(x,y),124,p,area=[('o',q[0][0],q[0][1],25.5,25.5)]+[('o',a,b,5.5,5.5) for a,b in q[1:]],turn=t,clear=.75,shade=None)
    return n
@recipe
def v_bar_teardrop_necklace(n): # 45 cm, flat chain 3.5 mm, stone 10 x 14 mm
    x,y=10.05,24.05; A=Tape('v-bar-teardrop-necklace~0',[(716,470),(722,452),(736,422),(752,385),(763,345),(772,310),(780,275),(786,235),(788,190),(787,140),(782,95),(774,50),(766,12)],190,.20,period=.36,chroma=(24,34),solid=.13,see='q/tape-v.jpg')
    a,b=22.,-5.; r=lambda v,t:(x+v[0]*np.cos(np.radians(t))-v[1]*np.sin(np.radians(t)),y+v[0]*np.sin(np.radians(t))+v[1]*np.cos(np.radians(t))); el=r((-1.40,-1.20),a); er=r((1.40,-1.20),b)
    L,Q=way(yl=y,EL=el,ER=er); n.chain(A,L); n.chain(A,Q,flip=True)
    n.put('n-vbars',(x,y),57,(500,736),area=[[(404,640),(501,700),(501,739),(470,739),(404,690)]],turn=a,out=[[(400,640),(411,652),(410,690),(396,690)]]); n.put('n-vbars',(x,y),57,(500,736),area=[[(499,700),(600,636),(600,690),(530,739),(499,739)]],turn=b,out=[[(600,640),(589,652),(590,690),(604,690)]])
    return n.put('n-vdrop',(x,y-.06),160,(616,722),turn=19,clear=.7)
@recipe
def teardrop_lariat(n): # 40.5 cm, beads 4 mm, drop 11.5 cm
    x,y=10.30,21.60; B=[('n-bead2',(393,595),26),('n-bead3',(384,657),26.5),('n-bead1',(406,532),26)]
    L,Q=way(yl=y,EL=(x-.38,y-.28),ER=(x+.38,y-.28)); a=through([(x-.40,y+.10),(x-.44,y+1.2),(x-.42,y+4.),(x-.34,y+8.42)]); b=through([(x+.42,y+.12),(x+.56,y+1.),(x+.62,y+2.6),(x+.60,y+4.72)]); k=0
    for path,lo in ((L,.06),(Q,.06),(a,.12),(b,.12)):
        q=path[0]; n.wire(q[::12].tolist()+[q[-1].tolist()],.075,(46,100,150)); T=len(q)*.01; m=int((T-lo)/.515); 
        for i in range(m,-1,-1):
            c,p,r=B[(i*5+k)%2]; n.put(c,at(path,lo+i*.515),130,p,area=[('o',p[0],p[1],r-.6,r-.6)],gold=(71.,42.),tone=([0,30,60,85,100],[0,27,60,88,99]),shade=(.34,.20)); k+=1
    for p,(u,v) in (('teardrop-lariat~t1',at(a,99)),('teardrop-lariat~t2',at(b,99))): n.V=N.part(p,n.V,n.al,(u,v),0)
    n.wire([(x-.40,y-.1),(x-.2,y)],.10,(60,120,175)); n.wire([(x+.2,y),(x+.42,y-.08)],.12,(60,120,175)); return n.put('n-station',(x,y),50,(424,558.6),area=[('o',424,558.6,13.6,13.6)],clear=.6,gold=(71.,40.))
FINE=[(20,467),(50,479),(100,494),(150,508),(200,519),(250,529),(300,537),(338,540)]
@recipe
def marquise_layering_set(n): # 40 and 45 cm, chains 1.2 mm
    N.D['marquise-layering-set~drop']['deep']=.42
    A=Tape('marquise-layering-set~0',FINE,125,.085,period=.20,see='q/tape-marq.jpg'); return n.again({n.h:(A,A,dict(ends=((.06,.05),(-.06,.05)))),n.h+'~long':(A,A,dict(phase=.7,ends=((.05,.06),(-.05,.06))))})
@recipe
def toggle_link_chain(n): # 50 cm, links 4 mm wide
    P=[(429.4,651),(437,628.4),(445.4,605.5),(453,583.6),(460,564.4),(465.5,546),(472.8,525.5),(480.6,505),(489.7,484.4),(497.5,466)]; A=Tape('toggle-link-chain~2',P,66,.25,period=1.35,smooth=.3,mid=0,win=.2,chroma=(24,36),close=2,shut=3,gain=1.35,dl=-7,rich=1.05,see='q/tape-tog.jpg')
    return n.again({n.h:(A,A,dict())})
@recipe
def baroque_pearl_lariat(n): # snake chain 1.5 mm
    A=Tape('baroque-pearl-lariat~4',[(318,345),(333,387),(354.3,440.6),(375,490),(397,535),(415,566),(428,589)],88,.095,solid=.075,ends=(.55,2.25),gain=.8,dl=4,rich=1.08,see='q/tape-snake.jpg'); return n.again({n.h:(A,A,dict(back=True))})
@recipe
def bold_nocturne_chain(n): # 46 cm, big links, as worn in the shop's photo; its repeats melt into one another
    n.again({},melt=.22); return n.gone([('o',7.95,16.95,.13,.46),('o',8.02,18.12,.09,.40),('o',18.27,15.35,.13,.42),('o',17.13,17.48,.15,.40),('o',15.73,19.83,.15,.40)],soft=.05).soften(7.3,8.5,18.72)
@recipe
def duo_link_necklace(n): # the ragged shade beside one gold link becomes an even one
    from nfix import Neck
    return Neck(n.h,old=True).calm([(17.20,16.86),(17.42,16.86),(17.46,17.35),(17.02,17.72),(16.80,17.72),(17.10,17.25)],k=3.2,soft=.05,keep=[(17.262,16.78),(17.262,16.90),(17.235,17.075),(17.165,17.215),(16.75,17.75),(16.5,17.9),(16.4,17.6),(17.0,16.7)])
@recipe
def pear_fringe_wave_necklace(n): # 42 cm, polished wire 1.5 mm in waves, pears 10, 8 and 6 mm
    A=Tape('pear-fringe-wave-necklace~0',[(500,490),(520,489),(543,478),(560,464),(580,447),(605,441),(630,446),(650,460),(670,476),(688,492),(706,502),(722,503),(738,496),(752,480)],245,.085,smooth=.05,mid=0,solid=.072,close=5,ends=(0.,1.017),gain=.62,dl=3,rich=1.05,see='q/tape-wave.jpg')
    a,b=way(yl=22.35,rnd=True); q=np.vstack([a[0][::-1],b[0][1:]]); c=len(a[0])-1; t=np.gradient(q,axis=0); t/=np.hypot(*t.T)[:,None]; o=np.stack([-t[:,1],t[:,0]],1); s=(np.arange(len(q))-c)*.01; w=np.where(abs(s)<3.4,s/1.42,np.sign(s)*(3.4/1.42+(abs(s)-3.4)/1.22)); m=.125; Z=q+o*(m*np.cos(2*np.pi*w))[:,None]
    P=through(Z[::4].tolist(),.02); d=[int(np.argmin(np.hypot(*(P[0]-z).T))) for z in Z[::5]]; ii=[int(np.argmin(np.hypot(*(Z-z).T))) for z in P[0][::5]]; run=(np.arange(0,len(P[0]),5)*.01,np.array(w)[ii]+40.)
    at_=lambda k:Z[int(np.argmin(abs(w-k)))]
    for k,(cut,cm,p,flip,turn) in {-2:('n-pear-r1',365,(724,500),True,7),2:('n-pear-l1',365,(274,496),True,-7),-1:('n-pear-l1',285,(274,496),False,3),1:('n-pear-r1',285,(724,500),False,-3),0:('n-pear0',265,(501,497),False,0)}.items(): n.put(cut,at_(k),cm,p,turn=turn,flip=flip,clear=.8)
    return n.chain(A,P,run=run,melt=.10)
@recipe
def twin_heart_necklace(n): # 42 cm, pendant 8.5 mm across
    x,y=10.09,22.6; A=Tape('twin-heart-necklace~0',[(262,162),(275,190),(290,225),(305,262),(318,295),(332,330),(347,365),(362,398),(377,428),(388,447)],155,.075,period=.18); B=Tape('twin-heart-necklace~0',[(600,455),(618,435),(640,407),(663,376),(690,341),(715,310),(738,278),(760,247),(785,215)],155,.075,period=.18)
    L,Q=way(yl=y-.10,EL=(x-.42,y-.12),ER=(x+.42,y-.08)); n.chain(A,L,flip=True); n.chain(B,Q); return n.put('n-twin',(x,y),665,(500,640),clear=.75,turn=-8)
@recipe
def petite_heart_trio_necklace(n): # 42 cm, gold heart 7 mm
    x,y=10.09,22.6; A=Tape('petite-heart-trio-necklace~1',[(228,262),(250,292),(270,320),(290,350),(310,382),(330,412),(350,445),(370,475),(390,508),(400,526)],150,.075,period=.18); B=Tape('petite-heart-trio-necklace~1',[(602,540),(615,520),(632,496),(655,466),(680,434),(705,402),(730,370),(755,340),(780,312),(800,290)],150,.075,period=.18)
    L,Q=way(yl=y-.10,EL=(x-.66,y-.12),ER=(x+.62,y-.10)); n.chain(A,L,flip=True); n.chain(B,Q); return n.put('n-trio',(x,y),325,(515,625),clear=.7,turn=-3)
import nfixdata20; nfixdata20.fill(R)
