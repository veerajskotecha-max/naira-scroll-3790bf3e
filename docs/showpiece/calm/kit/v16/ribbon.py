"""The pearl ring's finger without the strands of hair that lie across it, and its bow whole. PYTHONPATH=py python3 r25/ribbon.py -> w1/g/on, w1/a, w1/g/at.json"""
import sys; sys.path[:0]=['../models','w1','py','.']
import cv2,numpy as np,json,os,shutil,sam
from look import R,AT,X
h='pearl-ribbon-ring'; b=f'w1/a-before16/{h}.png'
if not os.path.exists(b): shutil.copy(f'w1/a/{h}.png',b)
a=cv2.imread(b,0).astype(np.float32)/255; H,W=a.shape; I=cv2.imread(f"../stones/all/{h}__{R[h]['h']}.jpg"); I=cv2.resize(I,(W,H)) if I.shape[:2]!=(H,W) else I; F=I.astype(np.float32)
c0=np.array([.62,.303])*W; d=np.array([.776,-.631]); n=np.array([.631,.776]); L,B=300,110      # along her finger, across it
M=np.float32([[d[0],n[0],c0[0]-n[0]*B/2],[d[1],n[1],c0[1]-n[1]*B/2]]); S=cv2.warpAffine(F,M,(L,B),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP); cv2.imwrite('q/s0.png',S)
T=S.copy(); RR=lambda y:int(np.interp(y,[20,25,35,42,50,60,70,80,92,104],[209,207,199,187,184,183,173,164,153,140])); LL=lambda y:int(np.interp(y,[20,25,50,70,95,104],[142,139,121,103,78,69]))
for y in range(20,104):
    l=max(14,LL(y)); r=RR(y); u=int(np.clip(y,31,97)); v=int(np.clip(y,29,86)); p=np.median(S[u-2:u+3,l-12:l-1].reshape(-1,3),0); q=np.median(S[v-2:v+3,r+1:r+10].reshape(-1,3),0); t=np.linspace(0,1,r-l)[:,None]; t=t*t*(3-2*t); T[y,l:r]=p*(1-t)+q*t
G=cv2.GaussianBlur(T,(0,0),2.6); rs=np.random.RandomState(3); nz=cv2.GaussianBlur(rs.randn(B,L).astype(np.float32),(0,0),.8)[...,None]*3.2; w=np.zeros((B,L),np.float32)
for y in range(20,104): l,r=LL(y),RR(y); w[y,max(0,l):r]=1
w=cv2.GaussianBlur(w,(0,0),1.6)[...,None]; T=S*(1-w)+(G+nz)*w
u8=T.clip(0,255).astype(np.uint8); g=cv2.cvtColor(u8,cv2.COLOR_BGR2GRAY); bh=cv2.morphologyEx(g,cv2.MORPH_BLACKHAT,cv2.getStructuringElement(2,(11,11))); k=(bh>9).astype(np.uint8); box_=np.zeros_like(k); cv2.fillPoly(box_,[np.int32([(140,96),(178,58),(186,42),(196,24),(214,24),(206,40),(196,56),(188,66),(168,92)])],1); k=cv2.dilate(k*box_,np.ones((3,3),np.uint8)); T=cv2.inpaint(u8,k,4,cv2.INPAINT_TELEA).astype(np.float32)
cv2.imwrite('q/s2.png',np.vstack([S,T]).clip(0,255).astype(np.uint8))
out=[(0,45),(20,38),(40,33),(100,30),(145,26.5),(180,25.5),(205,26.5),(218,30),(232,33),(246,39),(252,45),(251,52),(243,60),(230,66),(222,72),(205,80),(180,86),(150,91),(120,94.5),(95,98.5),(60,108),(0,110)]
q=np.zeros((B*4,L*4),np.uint8); cv2.fillPoly(q,[np.int32(np.array(out)*4)],255); fm=cv2.resize(q,(L,B),interpolation=cv2.INTER_AREA).astype(np.float32)/255
back=lambda v:cv2.warpAffine(v,M,(W,H),flags=cv2.INTER_CUBIC,borderValue=0); fin=cv2.GaussianBlur(back(fm).clip(0,1),(0,0),.8); D=back(T); w2=np.maximum(w[...,0],cv2.GaussianBlur(k.astype(np.float32),(0,0),1)*1.6).clip(0,1); z=(cv2.GaussianBlur(back(cv2.dilate(w2,np.ones((3,3)))),(0,0),1).clip(0,1)*(fin>.02))[...,None]; F=F*(1-z)+D*z
e=sam.embed(h,I); q=[(.572,.32),(.56,.36),(.61,.32),(.64,.355),(.635,.39)]; o=[(.55,.33),(.59,.42),(.66,.30),(.58,.30),(.68,.40)]; m,iou=sam.mask(e,q+o,[1]*5+[0]*5); print(iou.max(),(m>0).sum()); m=(cv2.GaussianBlur((m>0).astype(np.float32),(0,0),1.)).clip(0,1); g=np.zeros((H,W),np.uint8); cv2.fillPoly(g,[np.int32(np.array([(.61,.30),(.68,.33),(.70,.30),(.66,.40),(.56,.37)])*W)],255); g=cv2.GaussianBlur(g.astype(np.float32)/255,(0,0),1)
box=np.zeros((H,W),np.float32); box[int(.27*H):int(.345*H),int(.54*W):int(.62*W)]=1; a=a*(1-box)      # beside the bow the old outline had caught her neck
new=np.maximum.reduce([a,fin,m,g]); near=np.hypot(*(np.mgrid[:H,:W]-np.array([.36*H,.60*W])[:,None,None]))<.16*W; k=cv2.morphologyEx((new>.5).astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8)); q_,l_,st,_=cv2.connectedComponentsWithStats((k==0).astype(np.uint8)); [new.__setitem__(l_==i,1.) for i in range(1,q_) if st[i,4]<500]
cv2.imwrite(f'w1/g/on/{h}.png',F.clip(0,255).astype(np.uint8)); cv2.imwrite(f'w1/a/{h}.png',(new*255).round().astype(np.uint8)); J=json.load(open('w1/g/at.json')); at=X.get(h,{}).get('at') or AT[f"{h}:{R[h]['h']}"][:2]; J[h]=['own',[float(at[0]),float(at[1])]]; json.dump(J,open('w1/g/at.json','w')); print(at)
