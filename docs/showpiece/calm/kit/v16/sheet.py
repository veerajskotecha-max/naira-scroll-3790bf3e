"""PYTHONPATH=py python3 r25/sheet.py <folder> <out> <per row> <size> <from> <to> [names…]: pictures with their names"""
import sys,cv2,glob,os,numpy as np
d,o,n,s,a,b=sys.argv[1],sys.argv[2],*map(int,sys.argv[3:7]); L=sys.argv[7:] or sorted(os.path.basename(f)[:-4] for f in glob.glob(d+'/*.jpg')); T=[]
for h in L[a:b]:
    i=cv2.imread(f'{d}/{h}.jpg'); k=s/i.shape[1]; i=cv2.resize(i,(s,int(i.shape[0]*k)),interpolation=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC); c=np.full((int(s*1.2)+18,s+4,3),255,np.uint8); i=i[:int(s*1.2)]; c[:i.shape[0],:s]=i; cv2.putText(c,h[:int(s/6.6)],(2,c.shape[0]-5),0,.4,(0,0,0),1); T.append(c)
while len(T)%n: T.append(np.full_like(T[0],255))
cv2.imwrite(o,np.vstack([np.hstack(T[i:i+n]) for i in range(0,len(T),n)]),[1,90]); print(len(L))
