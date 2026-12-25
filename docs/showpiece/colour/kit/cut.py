"""The jewel alone in colour on a black and white photo. python3 cut.py [names]
   A rough outline by hand; inside it a pixel is jewel when it differs from the skin around it."""
import sys, os; sys.path.insert(0,'py')
import cv2, numpy as np
def L(w,*p): return ('line',w,p)
def P(*p): return ('poly',0,p)
def H(*p): return ('hole',0,p)
R={
'bold-dome-huggies':[P((.603,.313),(.617,.315),(.630,.335),(.637,.365),(.633,.395),(.619,.416),(.600,.423),(.585,.413),(.572,.390),(.569,.360),(.575,.328),(.585,.335),(.597,.340),(.602,.335)),H((.598,.342),(.604,.338),(.604,.362),(.602,.385),(.600,.372))],
'emerald-halo-c-hoops':[P((.613,.215),(.643,.215),(.648,.235),(.651,.27),(.651,.30),(.645,.327),(.615,.329),(.609,.31),(.608,.28),(.615,.265),(.615,.24))],
'petite-bow-studs':[P((.590,.185),(.600,.174),(.615,.173),(.632,.179),(.645,.178),(.660,.181),(.672,.188),(.685,.198),(.683,.212),(.672,.215),(.657,.213),(.658,.235),(.638,.236),(.636,.210),(.632,.207),(.626,.215),(.624,.232),(.606,.233),(.604,.220),(.610,.206),(.600,.208),(.590,.198))],
'prism-pear-drop-hoops':[P((.405,.193),(.422,.193),(.425,.213),(.436,.216),(.436,.233),(.429,.240),(.434,.252),(.434,.272),(.437,.288),(.428,.293),(.417,.290),(.417,.27),(.416,.25),(.418,.240),(.410,.229),(.405,.215))],
'monochrome-enamel-hoops':[P((.684,.191),(.705,.189),(.726,.190),(.720,.215),(.718,.227),(.740,.226),(.739,.25),(.730,.265),(.718,.264),(.715,.277),(.69,.273),(.674,.263),(.668,.24),(.672,.213))],
'bold-nocturne-drops':[P((.606,.215),(.641,.215),(.652,.232),(.652,.262),(.642,.274),(.636,.280),(.635,.284),(.657,.288),(.663,.31),(.663,.345),(.652,.365),(.630,.372),(.606,.366),(.590,.345),(.587,.31),(.595,.288),(.616,.282),(.616,.276),(.604,.271),(.597,.255),(.597,.232)),H((.614,.232),(.632,.232),(.636,.242),(.636,.256),(.622,.258),(.613,.25)),H((.611,.306),(.620,.300),(.636,.300),(.640,.31),(.640,.340),(.633,.349),(.619,.349),(.611,.338))],
'pearl-double-halo-studs':[P((.575,.191),(.600,.185),(.630,.188),(.648,.202),(.654,.225),(.650,.252),(.632,.265),(.600,.267),(.573,.259),(.561,.24),(.559,.215),(.564,.200))],
'heart-solitaire-huggies':[P((.347,.226),(.357,.222),(.360,.25),(.367,.272),(.374,.280),(.366,.290),(.368,.296),(.378,.299),(.380,.312),(.374,.326),(.358,.335),(.343,.323),(.335,.310),(.337,.298),(.349,.295),(.348,.287),(.346,.270),(.343,.245))],
'emerald-deco-hoops':[P((.416,.294),(.449,.293),(.461,.301),(.449,.325),(.448,.36),(.449,.385),(.460,.395),(.468,.39),(.467,.35),(.470,.323),(.494,.330),(.499,.35),(.497,.375),(.490,.402),(.474,.422),(.446,.423),(.423,.413),(.412,.385),(.407,.345),(.413,.313))],
'serpentine-whisper-chain':[L(.011,(.342,.42),(.324,.455),(.312,.487)),L(.012,(.322,.536),(.36,.59),(.409,.624),(.4636,.644),(.512,.644),(.5545,.624),(.609,.581),(.67,.542),(.724,.503),(.76,.46),(.781,.412),(.775,.3825),(.7545,.375)),P((.464,.64),(.496,.64),(.503,.668),(.501,.714),(.450,.713),(.441,.697),(.441,.667),(.464,.663))],
'clover-garland-necklace':[L(.024,(.336,.416),(.324,.46),(.33,.487)),L(.026,(.335,.545),(.352,.570),(.387,.613),(.4345,.6426),(.494,.652),(.5545,.6396),(.6067,.609),(.6527,.570),(.695,.537),(.7315,.502),(.7606,.464),(.78,.4268),(.774,.3945),(.7545,.372))],
'pearl-legacy-necklace':[L(.022,(.358,.352),(.342,.373),(.338,.406)),L(.027,(.339,.42),(.346,.453),(.365,.49),(.391,.527),(.433,.567)),L(.012,(.433,.567),(.4636,.585),(.5036,.607),(.542,.595),(.563,.579)),L(.020,(.49,.600),(.52,.612)),L(.030,(.4976,.650),(.4976,.660)),L(.030,(.563,.579),(.609,.556),(.644,.521),(.676,.488),(.70,.448),(.71,.409),(.704,.385))],
'baguette-tennis-necklace':[L(.015,(.350,.228),(.336,.246),(.3267,.28),(.336,.319),(.364,.367),(.409,.407),(.4636,.4316),(.524,.4425),(.585,.435),(.645,.41),(.694,.367),(.728,.319),(.7436,.28),(.739,.258))],
'v-bar-teardrop-necklace':[L(.016,(.2976,.322),(.288,.351),(.294,.39),(.316,.429),(.3545,.468),(.397,.50),(.439,.527),(.476,.551),(.4976,.569),(.524,.543),(.5606,.52),(.609,.49),(.6576,.4585),(.70,.4195),(.7267,.38),(.7388,.346),(.724,.319)),P((.499,.560),(.516,.58),(.523,.597),(.516,.613),(.499,.616),(.482,.613),(.475,.597),(.482,.58))],
'duo-link-necklace':[L(.016,(.338,.381),(.330,.414),(.317,.4527)),L(.020,(.316,.46),(.316,.488),(.316,.5187)),L(.024,(.318,.522),(.343,.549),(.377,.571),(.425,.585),(.4727,.571),(.527,.554),(.579,.523),(.6295,.491),(.666,.464),(.711,.425),(.745,.381),(.759,.354))],
'prism-pear-drop-necklace':[L(.009,(.288,.3085),(.283,.3426),(.30,.3865),(.342,.44),(.397,.489),(.4515,.5425),(.494,.586),(.518,.606),(.542,.603),(.585,.562),(.633,.5055),(.682,.445),(.716,.391),(.7267,.357),(.712,.3426)),L(.014,(.528,.606),(.530,.669))],
'pearl-crescent-pendant':[L(.009,(.3667,.357),(.364,.396),(.381,.4596),(.421,.533),(.4636,.586),(.488,.606),(.50,.606),(.5485,.567),(.609,.518),(.67,.474),(.73,.4255),(.779,.3865),(.797,.359)),P((.476,.601),(.505,.601),(.507,.626),(.526,.636),(.530,.664),(.514,.686),(.482,.697),(.449,.689),(.440,.671),(.4485,.65),(.461,.633),(.476,.628))],
'two-tone-heart-snake-chain':[L(.011,(.282,.367),(.272,.406),(.282,.45),(.306,.489),(.33,.518)),L(.025,(.336,.53),(.361,.547),(.385,.567),(.422,.5825),(.4576,.593),(.4976,.595),(.54,.593),(.576,.5825),(.613,.568),(.639,.5464),(.665,.53)),L(.011,(.67,.522),(.682,.511),(.712,.469),(.733,.4255),(.74,.391))],
'bow-pear-drop-necklace':[L(.009,(.276,.333),(.276,.357),(.294,.40),(.336,.46),(.391,.528),(.4455,.592),(.4855,.631)),L(.009,(.524,.631),(.567,.587),(.615,.528),(.67,.465),(.712,.411),(.739,.357),(.736,.328)),P((.482,.623),(.505,.633),(.528,.623),(.530,.647),(.515,.652),(.520,.67),(.507,.681),(.495,.67),(.498,.652),(.482,.647))],
'toggle-link-chain':[L(.019,(.352,.283),(.334,.332),(.3267,.38),(.3327,.429),(.346,.477),(.3606,.532),(.385,.5866),(.409,.635),(.433,.671)),L(.014,(.447,.680),(.480,.680),(.498,.700),(.494,.727),(.465,.741),(.437,.727),(.431,.700),(.447,.680)),L(.019,(.494,.681),(.53,.653),(.567,.617),(.615,.572),(.6636,.52),(.712,.459),(.7545,.3986),(.781,.338),(.791,.289),(.773,.247))],
'prism-riviere-bracelet':[P((.453,.598),(.475,.590),(.50,.584),(.53,.590),(.57,.598),(.60,.608),(.64,.628),(.68,.653),(.717,.678),(.747,.703),(.768,.725),(.771,.75),(.757,.767),(.737,.782),(.71,.792),(.703,.782),(.723,.762),(.698,.747),(.698,.737),(.66,.707),(.62,.687),(.58,.662),(.55,.652),(.50,.637),(.475,.637),(.46,.652),(.445,.637),(.445,.615))],
'molten-panel-bracelet':[P((.393,.4556),(.4387,.466),(.4945,.501),(.55,.547),(.593,.60),(.596,.6355),(.573,.673),(.54,.6985),(.521,.688),(.528,.656),(.4925,.602),(.4417,.556),(.391,.5257),(.352,.5206),(.338,.5155),(.3605,.476))],
'lilac-papillon-ring':[P((.473,.451),(.50,.454),(.5145,.467),(.530,.4865),(.530,.508),(.508,.5145),(.508,.533),(.474,.533),(.471,.547),(.457,.5426),(.457,.530),(.437,.511),(.4405,.4855),(.475,.4875))],
'triple-coil-wrap-bangle':[P((.407,.3735),(.429,.365),(.487,.386),(.5197,.4327),(.5125,.451),(.4527,.4265),(.417,.406),(.404,.389))],
'emerald-carre-bracelet':[P((.462,.541),(.478,.526),(.544,.554),(.609,.5955),(.675,.633),(.730,.660),(.724,.681),(.698,.679),(.628,.641),(.553,.603),(.4855,.5655))],
'kiss-knot-bangle':[P((.398,.555),(.419,.536),(.47,.553),(.484,.549),(.508,.5757),(.55,.5757),(.575,.593),(.625,.621),(.683,.659),(.686,.676),(.667,.693),(.625,.678),(.559,.6364),(.531,.6326),(.498,.606),(.4516,.595),(.409,.576))],
'chevron-whisper-ring':[P((.521,.5493),(.585,.547),(.589,.557),(.596,.599),(.583,.605),(.553,.5848),(.5156,.5705),(.511,.562))],
'pearl-ribbon-ring':[P((.563,.3067),(.5766,.305),(.589,.320),(.589,.302),(.611,.296),(.6346,.3107),(.6346,.328),(.66,.334),(.668,.353),(.6595,.3696),(.639,.3725),(.649,.402),(.634,.411),(.609,.378),(.579,.382),(.553,.378),(.5457,.359),(.557,.3396),(.577,.3367))],
}
W=[P((.2915,.671),(.3125,.6593),(.3406,.669),(.397,.7087),(.46,.760),(.511,.8045),(.4918,.826),(.474,.8207),(.425,.772),(.3617,.721),(.3125,.693),(.293,.693))]
for k in 'navy rouge pink amethyst noir crystal silver'.split(): R[k]=W
HER=[P((.507,.578),(.512,.567),(.527,.562),(.552,.572),(.60,.594),(.65,.624),(.70,.664),(.737,.696),(.734,.708),(.722,.723),(.711,.721),(.70,.706),(.65,.666),(.60,.636),(.55,.606),(.525,.593),(.512,.593),(.504,.587))]
for k in 'navy rouge pink amethyst noir crystal silver'.split(): R[k+'-her']=HER
PEEL={'bold-dome-huggies':0,'prism-pear-drop-hoops':1,'monochrome-enamel-hoops':0,'bold-nocturne-drops':2,'heart-solitaire-huggies':1,'emerald-deco-hoops':6,'emerald-halo-c-hoops':6,'petite-bow-studs':6,'serpentine-whisper-chain':0,'clover-garland-necklace':0,'pearl-legacy-necklace':9,'baguette-tennis-necklace':0,'v-bar-teardrop-necklace':0,'duo-link-necklace':3,'prism-pear-drop-necklace':0,'pearl-crescent-pendant':0,'two-tone-heart-snake-chain':5,'bow-pear-drop-necklace':0,'toggle-link-chain':2,'prism-riviere-bracelet':5,'molten-panel-bracelet':0,'lilac-papillon-ring':0,'triple-coil-wrap-bangle':0,'emerald-carre-bracelet':1,'kiss-knot-bangle':0,'chevron-whisper-ring':2,'pearl-ribbon-ring':2,'pearl-double-halo-studs':4}
PINK={'pink','rouge','prism-riviere-bracelet','lilac-papillon-ring','prism-pear-drop-hoops','prism-pear-drop-necklace','clover-garland-necklace'}
FAM={'navy','rouge','pink','amethyst','noir','crystal','silver'}
def src(n): return f'app/public/p/{n}.webp' if n.endswith('-her') else f'app/public/p/{n}-wrist.webp' if n in FAM else f'app/public/p/{n}-worn.webp'
def roi(n,h,w):
    m=np.zeros((h,w),np.uint8); holes=np.zeros_like(m)
    for kind,wd,pts in R[n]:
        a=np.array([[x*w,y*h] for x,y in pts])
        if kind=='line':
            # a smooth line through the points
            t=np.r_[0,np.cumsum(np.hypot(*np.diff(a,axis=0).T))]; 
            from scipy.interpolate import PchipInterpolator
            u=np.linspace(0,t[-1],int(t[-1]/3)+2); q=np.c_[PchipInterpolator(t,a[:,0])(u),PchipInterpolator(t,a[:,1])(u)] if len(a)>2 else a
            cv2.polylines(m,[np.round(q*8).astype(np.int32)],False,255,max(1,round(2*wd*w)),cv2.LINE_AA,3)
        else: cv2.fillPoly(holes if kind=='hole' else m,[np.round(a*8).astype(np.int32)],255,cv2.LINE_AA,3)
    return m,holes
def cut(n):
    im=cv2.imread(src(n)); h,w=im.shape[:2]; m,holes=roi(n,h,w)
    ys,xs=np.where(m>0); pad=40; x0,x1=max(0,xs.min()-pad),min(w,xs.max()+pad); y0,y1=max(0,ys.min()-pad),min(h,ys.max()+pad)
    c=im[y0:y1,x0:x1]; r=m[y0:y1,x0:x1]>100; ho=holes[y0:y1,x0:x1]>100
    lab=cv2.cvtColor(c.astype(np.float32)/255,cv2.COLOR_BGR2LAB)
    big=cv2.dilate(r.astype(np.uint8),np.ones((5,5),np.uint8))>0
    # the skin as it would be without the jewel: its surroundings spread inwards
    k=(~big).astype(np.float32); s=26
    num=cv2.GaussianBlur(lab*k[...,None],(0,0),s); den=cv2.GaussianBlur(k,(0,0),s)[...,None]; skin=num/np.maximum(den,1e-3)
    d=lab-skin; dl,da,db=d[...,0],d[...,1],d[...,2]
    chroma=np.hypot(da,db); diff=np.sqrt((dl*0.55)**2+da**2*1.6+db**2*1.2)
    # a shadow is the same skin, only darker: hue kept, no sharp detail
    g=cv2.GaussianBlur(lab[...,0],(0,0),1.0); det=np.abs(cv2.Laplacian(g,cv2.CV_32F,ksize=3)); det=cv2.GaussianBlur(det,(0,0),1.6)
    shadow=(dl<0)&(chroma<9)&(det<2.2)
    hard=(diff>15)&~shadow&r&~ho; soft=(diff>8)&~shadow&r&~ho
    gc=np.full(c.shape[:2],cv2.GC_BGD,np.uint8); gc[r]=cv2.GC_PR_BGD; gc[soft]=cv2.GC_PR_FGD; gc[hard]=cv2.GC_PR_FGD; gc[ho]=cv2.GC_BGD
    bg,fg=np.zeros((1,65)),np.zeros((1,65))
    try:
        cv2.grabCut(c,gc,None,bg,fg,4,cv2.GC_INIT_WITH_MASK); f=((gc==1)|(gc==3))&r
    except cv2.error: f=hard
    f=f|hard
    f=cv2.morphologyEx(f.astype(np.uint8),cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7)))
    # drop specks far from the piece
    nl,lb,st,_=cv2.connectedComponentsWithStats(f,connectivity=8)
    for i in range(1,nl):
        if st[i,4]<30: f[lb==i]=0
    # bare skin seen through a link or a loop is not the jewel
    # the skin's own local colour, kept even where the piece is dense
    flat=(np.abs(da)<6)&(np.abs(db)<8)&(np.abs(dl)<20)&(det<3.0)
    flat=cv2.morphologyEx(flat.astype(np.uint8),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(3,3)))>0
    f=(f>0)&~ho&~flat
    # peel the fringe: skin and its shadow keep the skin's hue, metal and stones do not
    hue=np.degrees(np.arctan2(lab[...,2],lab[...,1])); ch=np.hypot(lab[...,1],lab[...,2]); sh=np.degrees(np.arctan2(skin[...,2],skin[...,1]))
    skinlike=(np.abs(hue-sh)<9)&(ch>9)&(lab[...,0]<skin[...,0]+7)
    e=cv2.getStructuringElement(cv2.MORPH_CROSS,(3,3))
    for _ in range(PEEL.get(n,1)):
        edge=f&~(cv2.erode(f.astype(np.uint8),e)>0); f=f&~(edge&skinlike)
    fu=f.astype(np.uint8); nl,lb,st,_=cv2.connectedComponentsWithStats(fu,connectivity=8)
    for i in range(1,nl):
        if st[i,4]<14: fu[lb==i]=0
    f=cv2.morphologyEx(fu,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(3,3)))>0
    f=cv2.dilate(f.astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(3,3)))
    a=cv2.GaussianBlur(f.astype(np.float32),(0,0),1.1)
    full=np.zeros((h,w),np.float32); full[y0:y1,x0:x1]=a
    return im,full
def ramp(x,a,b): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def true_white(im,pink=False):
    """Silver, pearl and clear stones take a warm cast from the skin; on a grey photo that reads as pink. Warm pale tones go back to neutral; gold (yellower) and every coloured stone stay as they are."""
    lab=cv2.cvtColor(im.astype(np.float32)/255,cv2.COLOR_BGR2LAB); a,b=lab[...,1],lab[...,2]; c=np.hypot(a,b); h=np.degrees(np.arctan2(b,a))
    warm=(ramp(h,30,44) if pink else ramp(h,8,24))*(1-ramp(h,62,72)); pale=1-ramp(c,20,36); k=1-.88*warm*pale
    lab[...,1]=a*k; lab[...,2]=b*k
    return np.clip(cv2.cvtColor(lab,cv2.COLOR_LAB2BGR)*255,0,255)
def bw(im):
    g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY).astype(np.float32)/255
    g=np.clip((g-.5)*1.06+.525,0,1); g=g*g*(3-2*g)*.25+g*.75
    return np.repeat((g*255)[...,None],3,2)
if __name__=='__main__':
    names=sys.argv[1:] or list(R)
    os.makedirs('cut',exist_ok=True)
    for n in names:
        im,a=cut(n); o=bw(im)*(1-a[...,None])+true_white(im,n.replace('-her','') in PINK)*a[...,None]
        cv2.imwrite(f'cut/{n}.png',np.clip(o,0,255).astype(np.uint8)); cv2.imwrite(f'cut/{n}-mask.png',(a*255).astype(np.uint8))
        
