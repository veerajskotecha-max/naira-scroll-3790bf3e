"""PYTHONPATH=py python3 q/join.py <out.jpg> <a row> <width of each> <pictures...>"""
import cv2,sys,numpy as np
o,n,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); I=[cv2.imread(f) for f in sys.argv[4:]]; I=[cv2.resize(i,(w,round(i.shape[0]*w/i.shape[1])),interpolation=cv2.INTER_AREA) for i in I]; h=max(i.shape[0] for i in I)
I=[cv2.copyMakeBorder(i,0,h-i.shape[0]+8,0,8,cv2.BORDER_CONSTANT,value=(190,190,190)) for i in I]; I+= [np.full_like(I[0],190)]*(-len(I)%n); r=cv2.vconcat([cv2.hconcat(I[k:k+n]) for k in range(0,len(I),n)]); cv2.imwrite(o,r,[1,88]); print(r.shape)
