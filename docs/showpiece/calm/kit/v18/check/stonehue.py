"""PYTHONPATH=py python3 q/stonehue.py <part> <of>   the colour of the stones in the trial's picture against the shop's own photo, place by place"""
import cv2,numpy as np,json,sys,os; sys.path[:0]=['q','on']
from cmp import feat,match
part,of=int(sys.argv[1]),int(sys.argv[2]); J=[e for i in range(4) for e in json.load(open(f'q/cmp/r{i}.json'))]
def pic(src):
    f,_,p=src.partition('#'); I=cv2.imread('app3/public/'+f,-1)
    if I.ndim==3 and I.shape[2]==4: a=I[...,3:].astype(np.float32)/255; I=(I[...,:3]*a+255*(1-a)).round().astype(np.uint8)
    if not p: return I
    w=I.shape[1]; n=[float(v) for v in p.split(',')]; return I[round(n[0]*w):round((n[0]+n[1])*w)]
lab=lambda I:cv2.cvtColor(cv2.GaussianBlur(I,(0,0),1.5).astype(np.float32)/255,cv2.COLOR_BGR2LAB)
out=[]; F={}
for e in J[part::of]:
    if e['role'] not in('close','whole','tile') or e.get('photo') is None: continue
    k=f"{e['h']}~{e['photo']}"; p=f"../ref/img/{k}.jpg"
    if not os.path.exists(p): continue
    try:
        I=cv2.imread(p); T=pic(e['src']); f=600/T.shape[1]; T=cv2.resize(T,None,fx=f,fy=f,interpolation=cv2.INTER_AREA); n,M=match(feat(T),feat(I))
        if M is None: continue
        X=cv2.warpAffine(I,M,T.shape[1::-1],flags=cv2.INTER_AREA,borderValue=(255,255,255)); a,b=lab(X),lab(T); hue=lambda L:np.degrees(np.arctan2(L[...,2],L[...,1]))%360; ch=lambda L:np.hypot(L[...,1],L[...,2])
        ha,hb,ca,cb=hue(a),hue(b),ch(a),ch(b); stone=(ca>20)&(cb>20)&((hb<35)|(hb>112))&((ha<38)|(ha>108))
        if stone.sum()<400: continue
        # by colour families in the photo
        r=[]
        for lo in range(0,360,40):
            m=stone&(ha>=lo)&(ha<lo+40)
            if m.sum()<250: continue
            d=((hb-ha+180)%360-180)[m]; r.append([lo,int(m.sum()),round(float(np.median(ha[m])),1),round(float(np.median(d)),1),round(float(np.median(cb[m])/np.median(ca[m])),2),round(float(np.median(b[...,0][m])-np.median(a[...,0][m])),1)])
        if r: out.append(dict(k=f"{e['h']}:{e['role']}:{e['n']}",say=e.get('say',''),n=n,r=r))
    except Exception as x: print('!!',k,repr(x)[:90])
json.dump(out,open(f'q/stonehue{part}.json','w')); print(part,len(out))
