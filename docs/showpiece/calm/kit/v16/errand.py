import sys,json,cv2,numpy as np
d,out,a,b=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); cols=int(sys.argv[5]) if len(sys.argv)>5 else 6; W=int(sys.argv[6]) if len(sys.argv)>6 else 320; V=[]
for f,s in json.load(open(d+'/list.json'))[a:b]:
    if not f: continue
    I=cv2.imread(f'{d}/{f}'); I=cv2.resize(I,(W,round(I.shape[0]*W/I.shape[1])),interpolation=cv2.INTER_AREA); t=np.full((26,W+12,3),255,np.uint8); cv2.putText(t,s[:60],(2,17),0,.38,(0,0,160),1,16); I=cv2.copyMakeBorder(I,0,10,0,12,cv2.BORDER_CONSTANT,value=(150,150,150)); V.append(np.vstack([t,I]))
while len(V)%cols: V.append(np.full_like(V[0],255))
cv2.imwrite(out,np.vstack([np.hstack(V[i:i+cols]) for i in range(0,len(V),cols)]),[1,88])
