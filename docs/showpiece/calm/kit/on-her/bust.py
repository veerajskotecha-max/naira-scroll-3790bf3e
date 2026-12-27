"""Where her ear, her lips and the necklace are in the photo she wears each of the 34 on, in cm: python3 n1/bust.py -> n1/busts.json"""
import json,os,numpy as np,cv2; from scipy.interpolate import PchipInterpolator as F
MV=json.load(open('n1/moved.json')); R=json.load(open('../all/roles.json')); B={}
own={ # w: her photo's width in cm; lobe: pierced x,y and the end of it; lips; the necklace's lower edge, all in shares of the photo
'baroque-pearl-lariat':(26,(.665,.137,.158),(.18,.15),1,0,[(.33,.55),(.345,.66),(.36,.74),(.30,.90),(.45,.66),(.50,.625),(.62,.54),(.73,.43)]),
'bold-nocturne-chain':(19.5,(.815,.118,.138),(.495,.165),1,0,[(.25,.43),(.26,.54),(.33,.635),(.42,.70),(.51,.72),(.58,.70),(.65,.66),(.76,.54),(.79,.43)]),
'charm-box-chain':(24,(.755,.108,.124),(.385,.152),1,0,[(.32,.43),(.325,.51),(.38,.625),(.464,.73),(.54,.65),(.624,.575),(.70,.51),(.785,.425)]),
'cushion-bezel-pendant':(24,(.73,.03,.044),(.39,.045),1,0,[(.285,.33),(.34,.44),(.42,.535),(.50,.615),(.57,.55),(.66,.45),(.735,.33)]),
'heartline-paperclip-necklace':(24.8,(.748,.107,.13),(.34,.16),1,1,[(.30,.45),(.307,.54),(.373,.60),(.462,.64),(.53,.62),(.596,.59),(.729,.485),(.795,.383)]),
'lumiere-oval-necklace':(26.8,(.69,.03,.049),(.31,.062),1,0,[(.33,.36),(.35,.50),(.433,.62),(.533,.66),(.60,.64),(.667,.61),(.756,.48),(.775,.39)]),
'lumiere-oval-solitaire-pendant':(23.8,(.77,.042,.055),(.49,.054),1,0,[(.275,.33),(.358,.495),(.43,.60),(.502,.70),(.58,.60),(.669,.475),(.75,.33)]),
'molten-solitaire-pendant':(24.2,(.215,.055,.073),(.625,.038),-1,1,[(.24,.34),(.316,.47),(.43,.62),(.551,.76),(.61,.64),(.66,.51),(.69,.395)]),
'pearl-heart-layered-necklace':(22.6,(.757,.062,.083),(.497,.045),1,0,[(.26,.40),(.30,.51),(.367,.60),(.43,.64),(.498,.67),(.565,.64),(.633,.60),(.707,.50),(.755,.405)]),
'petite-heart-trio-necklace':(25.5,(.73,.054,.078),(.36,.095),1,1,[(.31,.37),(.38,.50),(.46,.58),(.547,.645),(.636,.53),(.69,.46),(.742,.405)]),
'petite-pear-solitaire-necklace':(23.8,(.735,.032,.046),(.40,.045),1,0,[(.29,.33),(.36,.46),(.43,.54),(.496,.622),(.57,.53),(.65,.44),(.735,.33)]),
'round-solitaire-pendant':(24,(.735,.031,.046),(.40,.045),1,0,[(.28,.33),(.36,.45),(.43,.54),(.498,.64),(.57,.54),(.66,.44),(.735,.34)]),
'serpentine-whisper-chain-silver':(27,(.335,.085,.108),(.64,.16),-1,0,[(.315,.42),(.35,.53),(.43,.63),(.511,.685),(.57,.655),(.618,.60),(.66,.51),(.70,.42)]),
'petite-pearl-chain':(21,(.79,.112,.13),(.507,.146),1,0,[(.26,.40),(.289,.49),(.367,.57),(.44,.61),(.509,.635),(.58,.61),(.651,.57),(.733,.50),(.77,.40)])}
def put(h,w,ar,lobe,lips,side,hand,P,near=0):
    P=sorted(map(tuple,P)); x=np.array([p[0] for p in P]); y=np.array([p[1] for p in P]); X=np.linspace(x[0],x[-1],13); Y=F(x,y)(X); k=int(np.argmin(abs(X-x[y.argmax()]))); Y[k]=max(Y[k],y.max()); c=lambda u,v:[round(u*w,2),round(v*w*ar,2)]
    B[h]={'w':w,'ar':round(ar,4),'lobe':[*c(*lobe[:2]),round(lobe[2]*w*ar,2)],'lips':c(*lips),'side':side,'line':[c(a,b) for a,b in zip(X,Y)],**({'hand':1} if hand else {})}
for h,(w,lobe,lips,side,hand,P) in own.items():
    i=R[h]['h']; f=f'../all/hs/{h}-{i}.png'; I=cv2.imread(f if os.path.exists(f) else f'../stones/all/{h}__{i}.jpg'); put(h,w,I.shape[0]/I.shape[1],lobe,lips,side,hand,P)
for h,P in MV.items(): put(h,24,1200/896,(.755,.108,.124),(.385,.152),1,0,P)
json.dump(B,open('n1/busts.json','w')); print(len(B),sorted(set(json.load(open('w1/todo.json'))[0])-set(B)))
