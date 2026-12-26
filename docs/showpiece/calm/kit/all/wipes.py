"""Leftovers of the block, and ends the photo cut off: white, softly. Run once. python3 wipes.py"""
import cv2,numpy as np,os
D=[('bold-nocturne-chain',[(907,40),(911,95),(914,130),(903,158),(960,230),(1000,230),(1000,40)],3,0),
('marquise-drop-choker',[(958,860),(950,898),(938,920),(912,932),(890,945),(850,960),(850,1000),(1000,1000),(1000,860)],5,0),
('bow-and-heart-gift-set',[(-20,-20),(180,60),(110,112),(82,121),(62,127),(50,140),(50,150),(-20,190)],2,0),
('bow-and-heart-gift-set',[(780,90),(840,122),(862,131),(878,126),(925,135),(925,40),(850,50)],2,0),
('serpentine-whisper-chain-silver',[(560,180),(600,228),(740,235),(800,240),(850,262),(900,285),(1000,325),(1010,180)],3,1)]
for k,P,s,guard in D:
    f=f'w/{k}-w.png'; g=f'w/{k}-w-a.png'; I=cv2.imread(f); a=cv2.imread(g,0)
    for p in (f,g):
        b='wb/'+os.path.basename(p)
        if not os.path.exists(b): cv2.imwrite(b,cv2.imread(p,-1))
    m=np.zeros(a.shape,np.uint8); cv2.fillPoly(m,[np.round(np.array(P)*16).astype(np.int32)],255,cv2.LINE_AA,4)
    if guard: m[cv2.dilate((a>40).astype(np.uint8),np.ones((7,7)))>0]=0
    m=cv2.GaussianBlur(m,(0,0),s).astype(np.float32)/255; cv2.imwrite(f,(I*(1-m[...,None])+255*m[...,None]).round().astype(np.uint8)); cv2.imwrite(g,(a*(1-m)).astype(np.uint8))
