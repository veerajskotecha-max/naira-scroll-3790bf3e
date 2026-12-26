"""pearls and other pale parts the rules of fixcut.block miss: round, set by hand"""
import cv2,numpy as np,sys
from fixcut import ground,block,save
from blocks import P
Q={'pearl-cradle-hoops':[(.349,.478,.055),(.654,.478,.056)],'pearl-heart-layered-necklace':[(.432,.055,.024),(.33,.2,.024),(.238,.364,.024),(.377,.57,.024),(.586,.5,.024),(.75,.358,.024),(.84,.204,.024)],'pearl-reverie-bracelet':[(.352,.27,.034),(.58,.292,.035)],'baroque-pearl-lariat':[(.395,.617,.03)]}
P['petite-pearl-chain']=[(.25,.1),(.46,.1),(.46,.2),(.55,.2),(.7,.08),(.75,.12),(.57,.4),(.45,.66),(.25,.45)]
for k in ['petite-pearl-chain','pearl-cradle-hoops','pearl-reverie-bracelet']: block(k,P[k])
for k,c in Q.items():
    a=cv2.imread(f'cut/fix/{k}-w.png',-1); h,w=a.shape[:2]
    for x,y,r in c: cv2.circle(a,(int(x*w*8),int(y*h*8)),int(r*w*8),(0,0,0,255),-1,cv2.LINE_AA,3)
    cv2.imwrite(f'cut/fix/{k}-w.png',a)
ground('lumiere-oval-necklace',t=16,flat=6,area=120)
