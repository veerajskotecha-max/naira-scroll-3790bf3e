"""Baguette Tennis Bracelet, close: the glare on its first stones had been whitened to grey and the inner edge had a notch. There the shop's photograph itself stands, in the light of the rest. After r22/whole2.py write (which it needs fresh)."""
import cv2,numpy as np,json,shutil
f='../all/w/baguette-tennis-bracelet-c'; I=cv2.imread(f+'.png').astype(np.float32); a=cv2.imread(f+'-a.png',0).astype(np.float32); O=cv2.imread('../stones/all/baguette-tennis-bracelet__%d.jpg'%json.load(open('../all/roles.json'))['baguette-tennis-bracelet']['c']).astype(np.float32); h,w=a.shape; m=max(h,w); Y,X=np.mgrid[0:h,0:w]
P=[(262,20),(275,80),(300,140),(335,195),(375,235),(432,268),(456,300),(345,345),(336,640),(300,622),(262,598),(236,562),(212,540),(168,502),(150,470),(134,425),(108,392),(97,350),(93,300),(95,200),(93,150),(92,110),(92,20)]
P=np.float32([[x/1520,.1+y/1520] for x,y in P])*m; z=np.zeros((h,w),np.uint8); cv2.fillPoly(z,[P.round().astype(np.int32)],255,cv2.LINE_AA); z=cv2.GaussianBlur(z.astype(np.float32)/255,(0,0),1.6)
ok=(a>250)&(X>.27*m)&(X<.6*m)&(Y>.35*m)&(O.max(2)>40); g=[np.median(I[...,c][ok]/np.maximum(O[...,c][ok],8)) for c in range(3)]; print('gain',np.round(g,2))
G=(O*np.float32(g)).clip(0,255); top=np.clip((Y/m-.11)/.02,0,1)*z; t=top[...,None]; R=(I*(1-t)+G*t).clip(0,255).round().astype(np.uint8); cv2.imwrite(f+'.png',R); cv2.imwrite(f+'-a.png',np.maximum(a,255*top).astype(np.uint8))
q=lambda Q:cv2.resize(Q[int(.1*m):int(.6*m),0:int(.5*m)].astype(np.uint8),(760,760)); cv2.imwrite('q/look2.jpg',np.hstack([q(O),q(I),q(R)]),[1,92])
