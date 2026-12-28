import cv2,numpy as np,sys; sys.path[:0]=['on','py']
import place as P
K=50.; T=[]; Q=[(15.2,29.2,-6,.95),(15.6,29.4,-12,.95),(16.2,29.6,-16,.95),(14.6,29.0,0,.95)]
import json; MV=json.load(open('n1/moved.json'))
for x,y,t,z in Q:
    q,a,_=P.arm(x,y,t,z); I=P.shade(P.B.copy(),a)*(1-a)+q
    for u,v in ((10.,22.9),(10.,25.),(10.,27.)): cv2.circle(I,(int(u*K),int(v*K)),7,(0,0,255),-1)
    c=np.array([(.335,.49),(.327,.547),(.344,.614),(.389,.68),(.418,.713),(.478,.672),(.567,.605),(.667,.539),(.756,.473),(.782,.435)])*[24*K,1200/896*24*K]; cv2.polylines(I,[c.round().astype(np.int32)],False,(0,120,255),3); T.append(cv2.resize(I,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA))
cv2.imwrite('q/place2.jpg',np.hstack(T).clip(0,255).astype(np.uint8),[1,92])
