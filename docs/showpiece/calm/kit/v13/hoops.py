"""Woven Gold Hoops: an outline as tight as the metal, without the cream of the set round it; the end cap as it was photographed, a breath deeper so that it does not melt into white.
PYTHONPATH=py python3 r22/hoops.py [write]"""
import cv2,numpy as np,sys,os,shutil
sys.argv=[sys.argv[0]]+sys.argv[1:]; import importlib.util as il; q=il.spec_from_file_location('w2','r22/whole2.py'); W2=il.module_from_spec(q); q.loader.exec_module(W2)
K='woven-gold-hoops-w'; A='../all/w/'; B='q/hoops-before/'; os.makedirs(B,exist_ok=True)
for z in('','-a'): os.path.exists(B+K+z+'.png') or shutil.copy(A+K+z+'.png',B+K+z+'.png')
I=cv2.imread(B+K+'.png').astype(np.float32); a=cv2.imread(B+K+'-a.png',0); O=cv2.imread('../stones/all/woven-gold-hoops__0.jpg'); el=lambda n:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n)); h,w=a.shape
# 1 the cap: the photograph itself
m=(np.abs(I-cv2.imread('q/woven-w-before.png').astype(np.float32)).max(2)>3).astype(np.uint8); n,l,st,_=cv2.connectedComponentsWithStats(cv2.morphologyEx(m,cv2.MORPH_OPEN,el(5))); j=1+st[1:,4].argmax(); d=cv2.dilate((l==j).astype(np.uint8),el(9)); x,y,ww,hh=cv2.boundingRect(d); yy=((np.mgrid[0:h,0:w][0]-y)/hh).clip(0,1)
G=O.astype(np.float32)*(1.0-.20*yy[...,None]**1.1)*np.float32([.80,.93,.965]); k=cv2.GaussianBlur(d.astype(np.float32),(0,0),2.2)[...,None]; I=I*(1-k)+G*k; print('cap',st[j])
# 2 the edge
inn=cv2.erode((a>200).astype(np.uint8),el(9)); out=cv2.dilate((a>25).astype(np.uint8),el(5)); tri=np.where(inn>0,1,np.where(out>0,.5,0)).astype(np.float32); al=W2.matte(O,tri); al=np.where(tri==1,1,np.where(tri==0,0,al)); al=np.clip((al-.30)/.62,0,1)
al=cv2.GaussianBlur(al.astype(np.float32),(0,0),.7); F=I
far=(cv2.dilate((a>12).astype(np.uint8),el(5))==0).astype(np.float32); nrm=cv2.GaussianBlur(far,(0,0),6)[...,None]+1e-4; S=np.where(far[...,None]>0,I,cv2.GaussianBlur(I*far[...,None],(0,0),6)/nrm); S=np.where(nrm<2e-3,255,S)
sh=np.clip((cv2.GaussianBlur(S.mean(2),(0,0),3)-240)/11,0,1)[...,None]; R=F*al[...,None]+S*(1-al[...,None]); R=R*sh+I*(1-sh); R=R.clip(0,255).round().astype(np.uint8)
if 'write' in sys.argv: cv2.imwrite(A+K+'.png',R); cv2.imwrite(A+K+'-a.png',(np.maximum(al,a/255.*(1-sh[...,0]))*255).astype(np.uint8))
c=lambda X:cv2.resize(X[150:700,100:880],None,fx=1.5,fy=1.5,interpolation=cv2.INTER_CUBIC); cv2.imwrite('q/look2.jpg',np.hstack([c(cv2.imread(B+K+'.png')),c(R)]),[1,92])
