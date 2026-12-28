"""The one photo of her and her one arm, in the colours of one light: PYTHONPATH=py python3 on/her.py -> on/her.png (28 cm, 50 dots a cm), on/hand.png (the arm with its shade, as large), on/hand.json, q/her.jpg"""
import cv2,numpy as np,json,sys; sys.path[:0]=['on','py']
import place as P
from tools import *
K=50.; X,Y,TURN,SIZE=15.0,29.1,-3.,.95
lab=lambda I:cv2.cvtColor((I.clip(0,255)/255).astype(np.float32),cv2.COLOR_BGR2LAB); bgr=lambda L:cv2.cvtColor(L.astype(np.float32),cv2.COLOR_LAB2BGR).clip(0,1)*255
B=P.B; H,W=B.shape[:2]; B=(B+(B-cv2.GaussianBlur(B,(0,0),1.5))*.55).clip(0,255)
q,a,M=P.arm(X,Y,TURN,SIZE); al=a[...,0]; I=q/np.maximum(a,1/255)
# her chest where the hand lies, and the hand
Lb=lab(B); La=lab(I); box=np.zeros((H,W),bool); box[int(18.5*K):int(26*K),int(8*K):int(17*K)]=1; chest=np.median(Lb[box&(Lb[...,0]>50)&(np.load('on/cloth.npy').max()>0)],0); core=cv2.erode((al>.99).astype(np.uint8),np.ones((41,41),np.uint8))>0; hand=np.median(La[core],0); print('chest',chest.round(1),'hand',hand.round(1))
goal=np.float32([chest[0]-1.6,chest[1]+.9,chest[2]-.2]); d=goal-hand; ch=np.hypot(La[...,1],La[...,2]); pale=np.clip((ch-12)/16,0,1); li=np.clip((La[...,0]-8)/40,0,1); La=La+np.dstack([d[0]*li,d[1]*pale,d[2]*pale]); I=bgr(La)
# a hand is round: it turns from the light at its lower edge
p=60; A=cv2.copyMakeBorder((al>.5).astype(np.float32),p,p,p,p,cv2.BORDER_REPLICATE); g=lambda dx,dy,s:np.clip((1-cv2.GaussianBlur(cv2.warpAffine(A,np.float32([[1,0,dx*K],[0,1,dy*K]]),A.shape[::-1],borderMode=cv2.BORDER_REPLICATE),(0,0),s*K)[p:-p,p:-p]),0,1)
low=g(-.16,-.22,.34); I=I*(1-(low*.17)[...,None]*np.float32([1.1,1.,.78]))
# the shade it throws: close and dark where it touches, wide and soft below
S=lambda dx,dy,s:cv2.GaussianBlur(cv2.warpAffine(cv2.copyMakeBorder(al,p,p,p,p,cv2.BORDER_REPLICATE),np.float32([[1,0,dx*K],[0,1,dy*K]]),(W+2*p,H+2*p),borderMode=cv2.BORDER_REPLICATE),(0,0),s*K)[p:-p,p:-p]
wall=cv2.resize(cv2.imread('on/wall.png',0),(W,H),interpolation=cv2.INTER_LINEAR).astype(np.float32)/255; sh=(1-(1-S(.04,.08,.09)*.32)*(1-S(-.1,.34,.5)*.36))*(1-wall); dark=np.float32([10,26,58]); out=al+sh*(1-al); C=(I*al[...,None]+dark*(sh*(1-al))[...,None])/np.maximum(out,1/255)[...,None]
cv2.imwrite('on/her.png',B.clip(0,255).round().astype(np.uint8)); cv2.imwrite('on/hand.png',np.dstack([C.clip(0,255),out*255]).round().astype(np.uint8)); cv2.imwrite('on/hand-a.png',(al*255).round().astype(np.uint8)); json.dump({'M':M.tolist(),'x':X,'y':Y,'turn':TURN,'size':SIZE,'K':K,'W':W,'H':H},open('on/hand.json','w'))
V=B*(1-out[...,None])+C*out[...,None]; cv2.imwrite('on/both.png',V.clip(0,255).round().astype(np.uint8)); cv2.imwrite('q/her.jpg',V.clip(0,255).astype(np.uint8),[1,92])
