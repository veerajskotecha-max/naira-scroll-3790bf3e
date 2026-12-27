import cv2,sys; sys.path[:0]=['r25']
from vcolour import *
V=[]
for h,say in [('baguette-tennis-bracelet','Crystal'),('baguette-tennis-necklace','Ruby'),('baguette-tennis-necklace','Emerald'),('baguette-huggies','Crystal'),('bougainvillea-vine-bracelet','Fuchsia'),('clover-garland-bracelet','White'),('linked-trio-ring','Silver'),('marquise-drop-choker','Silver'),('tubogas-dome-ring','Silver'),('aquarelle-riviere-bracelet','White')]:
    for k in 'ts': K=cv2.imread(f'r25/v/out/{h}~{say}-{k}.png',-1); I=view(h,k,K); V.append(cv2.resize(I,(230,230)))
import numpy as np
cv2.imwrite('q/vsee.jpg',np.vstack([np.hstack(V[:10]),np.hstack(V[10:])]),[1,92])
