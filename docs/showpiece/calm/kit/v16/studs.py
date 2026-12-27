"""The studs that belong to a set, for her ear: cut from the shop's own photo of them at the size the set's card states. PYTHONPATH=py python3 r25/studs.py -> e1/o/<set>.png, e1/lobes.json, q/studs.jpg"""
import sys,os,json,cv2,numpy as np; sys.path[:0]=['../models','py']; import sam
Z=72; sig=lambda v:1/(1+np.exp(-np.clip(v,-30,30)))
# photo, middle, half a side of the view; how long it is (cm); points on it, and beside it; where it goes into the lobe
S={'cushion-bezel-set':(2,515,265,60,1.0,[(.42,.52),(.42,.36),(.27,.5)],[(.9,.9),(.05,.9)],(.5,.45)),
'round-bezel-set':(2,475,313,60,1.1,[(.52,.5),(.52,.29),(.3,.5)],[(.95,.5),(.05,.9)],(.5,.45)),
'trillion-bezel-set':(2,460,300,60,1.0,[(.54,.5),(.35,.6),(.52,.3)],[(.95,.5),(.05,.9)],(.5,.42)),
'bow-and-heart-gift-set':(1,365,235,60,1.4,[(.36,.36),(.6,.3),(.52,.66),(.48,.44)],[(.95,.5),(.05,.9),(.2,.75)],(.5,.2)),
'first-light-set':(0,543,480,56,.73,[(.5,.5),(.36,.5),(.64,.5),(.5,.66),(.5,.36)],[(.62,.06),(.95,.8),(.05,.5),(.5,.95)],(.5,.45))}
# this one by hand: its claws and the stone have the colour of the block behind them
HAND={'first-light-set':[(26,12.5),(29,12),(33,13.5),(36,15),(41,12.5),(47,11),(54,10.5),(61,12),(67,15),(70.5,17.5),(72,15),(75,14.2),(78.5,15),(80,19),(80.2,26),(79.6,33),(79,38),(80.3,41),(82,46),(83,52),(82.8,58),(81,63.5),(80,69),(79,76),(77.5,80),(74,81.7),(70,81),(67,80.5),(60,82.3),(53,83),(46,82.5),(39,81),(33,78.5),(29.5,76),(27.5,78.2),(24,79),(20.5,77.5),(18.2,74),(18.8,70),(20.5,67.8),(18.5,63),(16.8,58),(16,52),(16.5,46),(18,41),(20.5,37),(19.3,32),(19.2,27),(20.5,21),(23,16)]}
J=json.load(open('e1/lobes.json')); V=[]
for h,(n,cx,cy,r,cm,p,q,hook) in S.items():
    if sys.argv[1:] and h not in sys.argv[1:]: continue
    I=cv2.imread(f'../stones/all/{h}__{n}.jpg'); C=cv2.resize(I[cy-r:cy+r,cx-r:cx+r],(1024,1024),interpolation=cv2.INTER_CUBIC)
    if h in HAND:
        t=np.linspace(0,1,40,endpoint=False); P=np.array(HAND[h])*10.24; R=np.roll(P,-1,0); Q_=np.vstack([P[k]+(R[k]-P[k])*t[:,None] for k in range(len(P))]); w_=61; ker=np.hanning(w_); ker/=ker.sum(); Q_=np.stack([np.convolve(np.r_[Q_[-w_:,i],Q_[:,i],Q_[:w_,i]],ker,'same')[w_:-w_] for i in (0,1)],1)
        a=np.zeros((1024,1024),np.float32); cv2.fillPoly(a,[Q_.round().astype(int)],1.,cv2.LINE_8); a=cv2.GaussianBlur(a,(0,0),4)
    else:
        e=sam.embed(f'set-{h}-{cx}-{cy}-{r}',C); best=None
        for k in range(3):
            j,iou=sam.mask(e,[list(v) for v in p+q],[1]*len(p)+[0]*len(q),box=None,pick=k); s=sig(j); m=s>.5; hit=np.mean([m[int(y*1023),int(x*1023)] for x,y in p])-np.mean([m[int(y*1023),int(x*1023)] for x,y in q]); sc=iou[k]+2*hit-(2 if m.mean()>.5 else 0)
            if best is None or sc>best[0]: best=(sc,s)
        a=np.clip((best[1]-.4)/.35,0,1).astype(np.float32); c_,l,st,_=cv2.connectedComponentsWithStats((a>.4).astype(np.uint8)); keep=np.isin(l,[i for i in range(1,c_) if st[i,4]>.03*(a>.4).sum()]); a*=keep; inv=1-(a>.4); c_,l,st,_=cv2.connectedComponentsWithStats(inv.astype(np.uint8)); a=np.where((l>0)&(st[l,4]<4000),1,a).astype(np.float32); cv2.imwrite(f'q/stud-{h}.png',(a*255).astype(np.uint8))
    ys,xs=np.where(a>.5); bx,by,bw,bh=xs.min(),ys.min(),np.ptp(xs)+1,np.ptp(ys)+1; z=max(bw,bh)/cm; pd=int(.7*z); A=cv2.copyMakeBorder(a,pd,pd,pd,pd,cv2.BORDER_CONSTANT); K=cv2.copyMakeBorder(C,pd,pd,pd,pd,cv2.BORDER_REPLICATE).astype(np.float32)/255; sl=np.s_[by:by+bh+2*pd,bx:bx+bw+2*pd]; A,K=A[sl],K[sl]
    from scipy import ndimage as nd
    inn=nd.distance_transform_edt(A>.5)>5; j=nd.distance_transform_edt(~inn,return_distances=False,return_indices=True); N=K[j[0],j[1]]; e_=np.clip((8-nd.distance_transform_edt(A>.5))/5,0,1)[...,None]*.85; K=K*(1-e_)+cv2.GaussianBlur(N,(0,0),1.5)*e_
    sh=cv2.warpAffine(cv2.GaussianBlur(A,(0,0),.10*z),np.float32([[1,0,-.07*z],[0,1,.10*z]]),(A.shape[1],A.shape[0]))*.62; sh=np.maximum(sh,cv2.GaussianBlur(A,(0,0),.05*z)*.4); o=A+sh*(1-A); ink=np.array([.03,.06,.15],np.float32); G=(K*A[...,None]+ink*(sh*(1-A))[...,None])/np.maximum(o,1e-4)[...,None]
    hx,hy=hook; w,ht=A.shape[1]/z,A.shape[0]/z; f=min(1,Z/z); P=np.dstack([G,o]).clip(0,1); P[...,:3]*=P[...,3:]; P=cv2.resize(P,(round(P.shape[1]*f),round(P.shape[0]*f)),interpolation=cv2.INTER_AREA); P[...,:3]/=np.maximum(P[...,3:],1e-4); im=(P*255).round().clip(0,255).astype(np.uint8); cv2.imwrite(f'e1/o/{h}.png',im)
    J[h]=dict(w=round(w,3),ar=round(ht/w,4),at=[round(float((pd+hx*bw)/A.shape[1]),4),round(float((pd+hy*bh)/A.shape[0]),4)],side=-1,low=round(float((1-hy)*bh/z),2),high=round(float(hy*bh/z),2)); print(h,J[h],im.shape)
    g=C.copy(); c=cv2.findContours((a>.5).astype(np.uint8),0,1)[0]; cv2.drawContours(g,c,-1,(0,0,255),4); b=im[...,3:]/255.; t=(im[...,:3]*b+np.array([120,160,205])*(1-b)).astype(np.uint8); s=400/max(t.shape[:2]); t=cv2.resize(t,None,fx=s,fy=s,interpolation=cv2.INTER_CUBIC); q_=np.full((400,400,3),(120,160,205),np.uint8); q_[:t.shape[0],:t.shape[1]]=t; V.append(np.vstack([cv2.resize(g,(400,400),interpolation=cv2.INTER_AREA),q_]))
json.dump(J,open('e1/lobes.json','w')); cv2.imwrite('q/studs.jpg',np.hstack(V),[1,92])
