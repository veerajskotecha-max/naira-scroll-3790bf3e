"""PYTHONPATH=py python3 q/bluespots.py <part> <of>   places in clear stones (or metal) that are blue or violet in the trial and not in the shop's photo"""
import cv2,numpy as np,json,sys,os; sys.path[:0]=['q','on']
from cmp import feat,match
cv2.setNumThreads(1)
part,of=int(sys.argv[1]),int(sys.argv[2]); J=[e for i in range(4) for e in json.load(open(f'q/cmp/r{i}.json'))]
def pic(src):
    f,_,p=src.partition('#'); I=cv2.imread('app3/public/'+f,-1)
    if I.ndim==3 and I.shape[2]==4: a=I[...,3:].astype(np.float32)/255; I=(I[...,:3]*a+255*(1-a)).round().astype(np.uint8)
    if not p: return I
    w=I.shape[1]; n=[float(v) for v in p.split(',')]; return I[round(n[0]*w):round((n[0]+n[1])*w)]
lab=lambda F:cv2.cvtColor(F.astype(np.float32),cv2.COLOR_BGR2LAB); G=lambda I,s:cv2.GaussianBlur(I,(0,0),s)
out=[]
for e in J[part::of]:
    if e['role'] not in('close','whole','tile') or e.get('photo') is None: continue
    p=f"../ref/img/{e['h']}~{e['photo']}.jpg"
    if not os.path.exists(p): continue
    try:
        I=cv2.imread(p); T=pic(e['src']); f=600/T.shape[1]; T=cv2.resize(T,None,fx=f,fy=f,interpolation=cv2.INTER_AREA); n,M=match(feat(T),feat(I))
        if M is None: continue
        X=cv2.warpAffine(I,M,T.shape[1::-1],flags=cv2.INTER_AREA,borderValue=(255,255,255)).astype(np.float32)/255; Y=T.astype(np.float32)/255; bare=cv2.erode((Y.min(2)>.975).astype(np.uint8),np.ones((9,9),np.uint8))>0; bare&=(X.min(2)<.995)
        if bare.sum()<800: continue
        g=np.median(X[bare],0); Xn=(X/np.maximum(g,.3)*.97).clip(0,1); a,b=lab(G(Xn,1.2)),lab(G(Y,1.2)); m=(b[...,2]<-8)&(b[...,2]<a[...,2]-6)&(b[...,0]>40)&(np.hypot(b[...,1],b[...,2])>np.hypot(a[...,1],a[...,2])+4); m=cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8)); c,l,st,ce=cv2.connectedComponentsWithStats(m,connectivity=8); P=[[round(float(ce[i][0])*1.5),round(float(ce[i][1])*1.5),int(st[i,4]),round(float(b[...,2][l==i].mean()),1),round(float(a[...,2][l==i].mean()),1)] for i in range(1,c) if st[i,4]>=14]
        if P: out.append(dict(k=f"{e['h']}:{e['role']}:{e['n']}",say=e.get('say',''),sum=sum(q[2]*-q[3] for q in P),big=max(q[2] for q in P),P=sorted(P,key=lambda q:-q[2])[:12]))
    except Exception as x: print('!!',e['h'],repr(x)[:90])
json.dump(out,open(f'q/bluespots{part}.json','w')); print(part,len(out))
