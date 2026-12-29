import sys,glob,os,json,cv2,numpy as np
d,out,cols,w,per=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5])
num={v:k for k,v in json.load(open('q/album/album.json')).items()} if os.path.exists('q/album/album.json') else {}
if num and not str(list(num.keys())[0])[0].isalpha(): num={v:k for k,v in num.items()}
fs=sorted(glob.glob(d+'/*.png'),key=lambda f:int(num.get(os.path.basename(f)[:-4],999)))
for s in range(0,len(fs),per):
    ims=[]
    for f in fs[s:s+per]:
        i=cv2.imread(f); i=cv2.resize(i,(w,round(i.shape[0]*w/i.shape[1])),interpolation=cv2.INTER_AREA); n=str(num.get(os.path.basename(f)[:-4],'?'))
        cv2.rectangle(i,(0,0),(34,18),(255,255,255),-1); cv2.putText(i,n,(2,14),cv2.FONT_HERSHEY_SIMPLEX,.5,(0,0,200),1,cv2.LINE_AA); ims.append(i)
    h=max(i.shape[0] for i in ims); rows=[]
    for r in range(0,len(ims),cols):
        row=[np.pad(i,((0,h-i.shape[0]+6),(0,6),(0,0)),constant_values=190) for i in ims[r:r+cols]]
        while len(row)<cols: row.append(np.full_like(row[0],190))
        rows.append(np.hstack(row))
    cv2.imwrite(f'{out}-{s//per}.png',np.vstack(rows)); print(s//per,len(ims))
