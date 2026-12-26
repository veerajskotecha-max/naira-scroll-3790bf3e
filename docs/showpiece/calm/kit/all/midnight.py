"""Her photo with the midnight bracelet: the backdrop as it was photographed (it had been torn), no orange left on straps and seams."""
import cv2,numpy as np
O=cv2.resize(cv2.imread('../stones/all/midnight-riviere-bracelet__1.jpg'),(1000,1242)); I=cv2.imread('wb/midnight-her.png'); L=lambda x: cv2.cvtColor(x.astype(np.float32)/255,cv2.COLOR_BGR2LAB); step=lambda x:(lambda t:t*t*(3-2*t))(np.clip(x,0,1))
z=np.zeros((1242,1000),np.uint8); cv2.fillPoly(z,[np.array([(0,0),(270,0),(270,200),(120,372),(70,372),(0,392)])],1); cv2.fillPoly(z,[np.array([(690,0),(1000,0),(1000,402),(970,398),(966,382),(930,376),(930,352),(870,356),(690,250)])],1)
k=cv2.GaussianBlur(z.astype(np.float32),(0,0),1.2)[...,None]; o=I*(1-k)+O*k
w=((I.min(2)>238)&(np.mgrid[:1242,:1000][0]<404)&(np.mgrid[:1242,:1000][1]>850)).astype(np.uint8); w=cv2.GaussianBlur(cv2.dilate(w,np.ones((3,3))).astype(np.float32),(0,0),.9)[...,None]; o=o*(1-w)+O*w
lo=L(cv2.GaussianBlur(O,(0,0),.8)); oo=L(o.astype(np.uint8)); r=np.zeros((1242*4,4000),np.uint8)
for P in ([(76,383),(80,378),(96,377),(102,387),(104,394),(90,396),(85,390)],[(888,570),(902,561),(900,585),(896,612),(894,620),(878,620),(882,600)],[(899,503),(905,482),(914,464),(928,456),(923,474),(911,496)]): cv2.fillPoly(r,[np.array(P)*4],255,cv2.LINE_AA)
m=cv2.GaussianBlur(cv2.resize(r,(1000,1242),interpolation=cv2.INTER_AREA).astype(np.float32)/255,(0,0),.8)
n=oo.copy(); n[...,0]=np.clip(lo[...,0]+np.clip(lo[...,0]-14,0,22),0,93); n[...,1]=.3; n[...,2]=3; n=cv2.cvtColor(n,cv2.COLOR_LAB2BGR)*255; o=o*(1-m[...,None])+n*m[...,None]
cv2.imwrite('hs2/midnight-riviere-bracelet-1.png',np.clip(o,0,255).round().astype(np.uint8)); cv2.imwrite('e1/mid2.png',np.clip(o,0,255).astype(np.uint8)); cv2.imwrite('e1/mid2m.png',(m*255).astype(np.uint8))
