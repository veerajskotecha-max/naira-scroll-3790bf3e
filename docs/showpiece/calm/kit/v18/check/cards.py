"""PYTHONPATH=py:ocr python3 q/cards.py <part> <of>   reads the words on the shop's size cards (the last photograph of every piece, and any other that says SIZE GUIDE), into q/cards/<handle>.json"""
import sys,glob,os,json,re,cv2
from rapidocr_onnxruntime import RapidOCR
S='S/ref/img/'; k,n=int(sys.argv[1]),int(sys.argv[2]); O='q/cards/'; os.makedirs(O,exist_ok=True)
o=RapidOCR(); by={}
for f in glob.glob(S+'*~*.jpg'): h,i=os.path.basename(f)[:-4].split('~'); by.setdefault(h,[]).append((int(i),f))
for h in sorted(by)[k::n]:
    if os.path.exists(O+h+'.json'): continue
    got=[]
    for i,f in sorted(by[h],reverse=True)[:3]:
        im=cv2.imread(f); r,_=o(im); w=[(x[1],round(float(x[2]),2),[int(x[0][0][0]),int(x[0][0][1]),int(x[0][2][0]),int(x[0][2][1])]) for x in (r or [])]; t=' '.join(x[0] for x in w)
        if re.search('SIZE|GUIDE|Measure|give or take',t,re.I): got=[i,im.shape[1],im.shape[0],w]; break
    json.dump(got,open(O+h+'.json','w'),ensure_ascii=False); print(h,'card' if got else 'NO CARD',flush=True)
