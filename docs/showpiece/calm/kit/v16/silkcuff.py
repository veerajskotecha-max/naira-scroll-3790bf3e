"""The mesh cuff whole: where it goes round her wrist it stood outside the arm's outline and was cut off. Its own photograph again, laid where it was. PYTHONPATH=py python3 r25/silkcuff.py -> q/o-before18/silk-mesh-cuff.png (then r25/narrow.py silk-mesh-cuff)"""
import cv2,numpy as np,os,shutil; from scipy import ndimage as nd
b='q/o-before18/silk-mesh-cuff.png'; first='q/o-before18/silk-mesh-cuff-cut.png'
if not os.path.exists(first): shutil.copy(b,first)
P=cv2.imread('../stones/all/silk-mesh-cuff__1.jpg'); I=cv2.imread(first,-1); M=np.load('q/silk-M.npy'); T=cv2.imread('q/silk-mask.png',0); r=190; x,y=535,int(.655*1242); H,W=I.shape[:2]
k=380/1024; S=np.float64([[k,0,x-r+k/2-.5],[0,k,y-r+k/2-.5]]); N=(np.vstack([M,[0,0,1]])@np.vstack([S,[0,0,1]]))[:2]
m=cv2.warpAffine((cv2.GaussianBlur(T,(0,0),3)).astype(np.float32)/255,N,(W,H),flags=cv2.INTER_AREA); C=cv2.warpAffine(P,M,(W,H),flags=cv2.INTER_CUBIC).astype(np.float32)
a=np.clip((m-.45)/.4,0,1); inn=nd.distance_transform_edt(m>.5)>3.5; j=nd.distance_transform_edt(~inn,return_distances=False,return_indices=True); e=np.clip((5-nd.distance_transform_edt(m>.5))/3,0,1)[...,None]*.8; C=C*(1-e)+cv2.GaussianBlur(C[j[0],j[1]],(0,0),.8)*e
al=I[...,3].astype(np.float32)/255; A=I[...,:3].astype(np.float32)
# what had been left of it beyond the arm goes; then the whole of it over the arm
o=a+al*(1-a); O=(C*a[...,None]+A*(al*(1-a))[...,None])/np.maximum(o,1e-4)[...,None]; cv2.imwrite(b,np.dstack([O,o*255]).clip(0,255).round().astype(np.uint8))
