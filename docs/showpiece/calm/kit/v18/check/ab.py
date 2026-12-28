"""PYTHONPATH=py:../models:../all python3 q/ab.py <out> <height> <per row> <key…> : untouched | now"""
import sys,cv2,json,os,numpy as np; sys.path[:0]=['on','q']
from fix import entry,picture
out,h,c=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); TR=json.load(open('q/truekeys.json')); T=[]
for k in sys.argv[4:]:
    t='on/true/'+k.replace(':','-')+'.png'; f=t if k in TR and os.path.exists(t) else 'on/fx/'+k.replace(':','-')+'.png'; a=picture(entry(k)['src']); b=cv2.imread(f); r=[]
    for n,i in (('first',a),('now',b)):
        i=cv2.resize(i,(round(h*i.shape[1]/i.shape[0]),h),interpolation=cv2.INTER_AREA); cv2.putText(i,k.replace('-bracelet','').replace('-earrings','')[:34]+' '+n,(4,14),0,.4,(0,0,200),1,16); r.append(cv2.copyMakeBorder(i,1,1,1,1,cv2.BORDER_CONSTANT,value=(190,190,190)))
    T.append(np.hstack(r+[np.full((h+2,8,3),120,np.uint8)]))
R=[]
for i in range(0,len(T),c): R.append(np.hstack(T[i:i+c]))
w=max(r.shape[1] for r in R); cv2.imwrite(out,np.vstack([np.pad(r,((0,0),(0,w-r.shape[1]),(0,0)),constant_values=255) for r in R]),[1,90]); print(out,w)
