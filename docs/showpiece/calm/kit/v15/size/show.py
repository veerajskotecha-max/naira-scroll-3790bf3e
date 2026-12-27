import cv2,numpy as np,json,sys
o=[]
for h in sys.argv[3:]:
    c=cv2.imread(f'w1/o/{h}.png',-1); J=json.load(open(f'w1/o/{h}.json')); H,W=c.shape[:2]; X,Y=int(J['at'][0]*W),int(J['at'][1]*H); r=int(sys.argv[2]); c=cv2.copyMakeBorder(c,r,r,r,r,cv2.BORDER_CONSTANT)[Y:Y+2*r,X:X+2*r]; al=c[...,3:]/255.; c=(c[...,:3]*al+np.float32([230,234,238])*(1-al)).astype(np.uint8); c=cv2.resize(c,(480,480),interpolation=cv2.INTER_AREA); cv2.putText(c,h[:34],(4,474),0,.5,(0,0,200),1,16); o.append(c)
while len(o)%4: o.append(np.full_like(o[0],255))
cv2.imwrite(sys.argv[1],np.vstack([np.hstack(o[i:i+4]) for i in range(0,len(o),4)]),[1,90])
