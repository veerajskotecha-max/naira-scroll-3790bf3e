"""The bow of the ribbon bracelet as large as stated. PYTHONPATH=py:w1:set:. python3 r25/bow.py"""
import sys,os; sys.path[:0]=['w1','py','.','set','r25']
import cv2,numpy as np
from strips import photo; from pinch import pinch
h='ribbon-bead-bracelet'; I=photo(h); t=pinch(I,(464.5,885),(33,21),.75,25); a=cv2.imread(f'w1/a2/{h}.png' if os.path.exists(f'w1/a2/{h}.png') else f'w1/a/{h}.png',0); m=np.zeros(I.shape[:2],np.uint8); cv2.ellipse(m,(464,885),(70,50),25,0,360,255,-1); cv2.imwrite(f'r25/t/{h}.png',t); cv2.imwrite(f'r25/t/{h}-a.png',a); cv2.imwrite(f'r25/t/{h}-m.png',m)
import pack; r=pack.make(h,t,a.astype(np.float32)/255); print(*r)
