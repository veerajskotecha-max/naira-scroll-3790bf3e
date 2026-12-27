"""a sheet of the pictures r25/near.cjs took: PYTHONPATH=py python3 r25/nearsheet.py <dir> <out.jpg> [cols] [from] [to]"""
import cv2,glob,sys,numpy as np
d,o=sys.argv[1:3]; n=int(sys.argv[3]) if len(sys.argv)>3 else 5; F=sorted(glob.glob(d+'/*.jpg'))[int(sys.argv[4]) if len(sys.argv)>4 else 0:int(sys.argv[5]) if len(sys.argv)>5 else 999]; V=[]
for f in F:
    I=cv2.imread(f); s=390/I.shape[1]; I=cv2.resize(I,None,fx=s,fy=s,interpolation=cv2.INTER_AREA); J=np.full((490,390,3),255,np.uint8); J[:min(490,I.shape[0])]=I[:490]; cv2.putText(J,f.split('/')[-1][:32],(4,486),0,.45,(0,0,255),1,16); V.append(J)
V+=[np.full((490,390,3),255,np.uint8)]*(-len(V)%n); cv2.imwrite(o,np.vstack([np.hstack(V[i:i+n]) for i in range(0,len(V),n)]),[1,88])
