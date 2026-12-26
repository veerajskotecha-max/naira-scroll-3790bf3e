import cv2,numpy as np
from PIL import Image
from fixcut import block,load,save,ground
P={'round-solitaire-pendant':[(.33,.2),(.72,.2),(.62,.5),(.59,.76),(.41,.76),(.4,.5)],
'seven-stone-station-necklace':[(.28,.2),(.73,.2),(.72,.6),(.52,.77),(.35,.68),(.28,.5)],
'teardrop-lariat':[(.5,.2),(.78,.2),(.78,.3),(.43,.65),(.41,.88),(.2,.88),(.2,.8),(.33,.72),(.33,.42)],
'toggle-link-chain':[(.28,.3),(.72,.3),(.72,.37),(.55,.45),(.45,.76),(.34,.76),(.28,.45)],
'tri-row-baguette-hoops':[(.33,.25),(.65,.25),(.65,.45),(.33,.45)],
'verdant-drop-earrings':[(.37,.22),(.62,.22),(.62,.46),(.37,.46)]}
def model(k,r='w'):
    I=load(k,r); a=np.asarray(Image.open(f'cut/m/{k}-{r}.png').convert('RGBA'))[...,3].astype(np.float32)/255; return I,cv2.resize(a,I.shape[1::-1])
def round_(a,c):
    h,w=a.shape; m=np.zeros((h,w),np.uint8)
    for x,y,r in c: cv2.circle(m,(int(x*w*8),int(y*h*8)),int(r*w*8),255,-1,cv2.LINE_AA,3)
    return np.maximum(a,m/255.)
if __name__=='__main__':
    for k,p in P.items(): block(k,p)
    I,a=model('torsade-pearl-cuff'); a=round_(a,[(.656,.283,.05)]); save('torsade-pearl-cuff','w',a)
    I,a=model('solitaire-drop-huggies'); a=round_(a,[(.468,.846,.098)]); save('solitaire-drop-huggies','w',a)
    I,a=model('aqua-heart-drops-silver'); h,w=a.shape; m=np.zeros((h,w),np.uint8); cv2.fillPoly(m,[np.int32([[x*w,y*h] for x,y in [(.2,.57),(.31,.57),(.4,.66),(.43,.79),(.3,.82),(.2,.7)]])],1); save('aqua-heart-drops-silver','w',a*(m==0))
    ground('verdant-ovale-bracelet'); ground('open-heart-layered-bracelet')
