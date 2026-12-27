"""The try-on pictures as few files: p/tw-*.webp and app3/src/tryon.json. PYTHONPATH=py python3 w1/sheets.py [hands] [ears] [necks]"""
import sys,os,json,glob,cv2,numpy as np,collections; from PIL import Image
P='app3/public/p/'; J='app3/src/tryon.json'; T=json.load(open(J)) if os.path.exists(J) else {}; M=json.load(open('app3/src/more.json')); what=sys.argv[1:] or ['hands','ears','necks']
R=json.load(open('../all/roles.json')); F=collections.Counter()
W=json.load(open('app3/src/calm.json')); W={p['handle']:p for p in W}
for p in M:
    for k,v in (p.get('with') or W.get(p['handle'],{}).get('with') or {}).items():
        for i,h in enumerate(v[:8]): F[h]+=3 if i==0 else 1
def save(f,I,q,aq=88): Image.fromarray(I).save(P+f,'WEBP',quality=q,alpha_quality=aq,method=6); return os.path.getsize(P+f)//1024
rgba=lambda f:cv2.cvtColor(cv2.imread(f,cv2.IMREAD_UNCHANGED),cv2.COLOR_BGRA2RGBA)
def small(I,f):
    if f>=.999: return I
    X=I.astype(np.float32)/255; X[...,:3]*=X[...,3:]; X=cv2.resize(X,(round(I.shape[1]*f),round(I.shape[0]*f)),interpolation=cv2.INTER_AREA); X[...,:3]/=np.maximum(X[...,3:],1/255); return (X.clip(0,1)*255).round().astype(np.uint8)
# her skin is one colour in all of them, whichever photograph the hand and the neck come from (r21/tone.py); and a hand is round: it turns away from the light at its edges
GOAL=np.float32([67.5,16.2,28.4]); ARM=np.float32([65.4,17.4,27.6]);   # her chest, where the arm lies before it, is a little darker and redder than her neck
TONE=json.load(open('r21/tone.json'))
def toned(I,k,d=None,edge=False,at=None,hold=np.float32([.72,.88,.88])):
    beyond=0
    if at is not None:   # where a bracelet goes round her wrist it stands clear of the arm: the first cut left a hair's breadth between the two, and that part is metal, not skin
        I=I.copy(); q=(I[...,3]>237).astype(np.uint8); H0,W0=q.shape; yy,xx=np.mgrid[:H0,:W0]; near=np.hypot(xx-at[0]*W0,yy-at[1]*H0)<4.6*48; pd=lambda M,n:cv2.copyMakeBorder(M,n,n,n,n,cv2.BORDER_REPLICATE)
        shut=cv2.morphologyEx(pd(q,20),cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(11,11)))[20:-20,20:-20]; I[...,3]=np.where((shut>0)&near&(I[...,3]>70),255,I[...,3]); q=(I[...,3]>237).astype(np.uint8); t=int(2.6*48)|1; arm=cv2.morphologyEx(pd(q,t),cv2.MORPH_OPEN,cv2.getStructuringElement(2,(t,t)))[t:-t,t:-t]
        o=cv2.morphologyEx(((I[...,3]>127)&(arm<1)&near).astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8)); n,lab,st,_=cv2.connectedComponentsWithStats(o,connectivity=8); keep=np.isin(lab,[i for i in range(1,n) if st[i,4]>150 and cv2.distanceTransform(pd((lab==i).astype(np.uint8),2),cv2.DIST_L2,5).max()>5]); beyond=cv2.GaussianBlur(cv2.dilate(keep.astype(np.uint8),np.ones((7,7),np.uint8)).astype(np.float32),(0,0),2.2)
    X=I[...,:3].astype(np.float32)/255; L=cv2.cvtColor(X,cv2.COLOR_RGB2LAB); l,a,b=cv2.split(L); h=np.degrees(np.arctan2(b,a)); c=np.hypot(a,b); d=((ARM if edge else GOAL)-np.float32(TONE[k][:3]))*hold if d is None else d
    s=lambda v,p,q:np.clip((v-p)/(q-p),0,1); m=s(c,7,14)*s(h,18,32)*(1-s(h,71,78))*s(l,6,20)*(1-s(c,52,62)); m=cv2.GaussianBlur(m,(0,0),1.6)*(1-beyond)
    pale=np.clip((c-9)/21,0,1)   # a nail or a light on the skin has little colour of its own: it must not lose what it has
    L+=m[...,None]*d*np.dstack([s(l,8,45)*((1-s(l,56,80)) if edge and d[0]>0 else (1-.6*s(l,82,97))),pale,pale]);   # what is light already is not made lighter: it would burn out
    O=cv2.cvtColor(L,cv2.COLOR_LAB2RGB).clip(0,1)
    al=I[...,3] if I.shape[2]==4 else None
    if edge:
        w=I.shape[1]; al=al.astype(np.float32)/255; hard=(al>.93).astype(np.uint8); p=30; pad=lambda M:cv2.copyMakeBorder(M,p,p,p,p,cv2.BORDER_REPLICATE)
        def within(X,d,b,ok=1):      # what lies d further in, carried out to the edge (and how far away that is)
            c=(D>d)&(ok>0)
            if not c.any(): return X,np.full(D.shape,1e4,np.float32)
            dist,lab=cv2.distanceTransformWithLabels((~c).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL); ys,xs=np.where(c); N=np.zeros((lab.max()+1,3),np.float32); N[lab[ys,xs]]=cv2.GaussianBlur(X,(0,0),b)[ys,xs]; return cv2.GaussianBlur(N[lab],(0,0),b*1.2),dist
        # the outermost rim still has the light of the photograph it was cut from: it takes the colour that lies a little further in
        D=cv2.distanceTransform(pad(hard),cv2.DIST_L2,5)[p:-p,p:-p]; sk=cv2.GaussianBlur((s(m,.35,.8)*(l>0)).astype(np.float32),(0,0),2.5).clip(0,1); Q=cv2.cvtColor(O.astype(np.float32),cv2.COLOR_RGB2LAB); calm=cv2.erode((sk>.9).astype(np.uint8),np.ones((19,19),np.uint8)); safe=cv2.GaussianBlur(cv2.erode(((sk>.5)|(hard<1)).astype(np.uint8),np.ones((25,25),np.uint8)).astype(np.float32),(0,0),4)
        far,off=within(Q,.036*w,6,calm); z=(np.clip(1-D/(.05*w),0,1)**.7*sk*safe*(D>0)*np.clip((.075*w-off)/(.03*w),0,1))[...,None]; z=z*np.float32([.0,.85,.85]); Q=Q*(1-z)+far*z; O=cv2.cvtColor(Q,cv2.COLOR_LAB2RGB).clip(0,1); inn=within(O,7,1.2)[0]; sk=sk*(.25+.75*safe)
        t=np.clip((7.5-D)/2.5,0,1)*(al>.25)*sk; lt=np.clip((O.mean(2)-inn.mean(2))/.04+.6,.55,1); t=(t*lt)[...,None]; O=O*(1-t)+inn*t
        # one pixel less, and a soft edge as a lens draws it
        cut=cv2.GaussianBlur(cv2.erode(pad(hard),np.ones((3,3),np.uint8)).astype(np.float32),(0,0),.95)[p:-p,p:-p]; halo=np.minimum(al,.5)*(1-hard)*cv2.GaussianBlur(cv2.dilate(((sk>.6)&(hard>0)).astype(np.uint8),np.ones((13,13),np.uint8)).astype(np.float32)*(1-cv2.dilate(((sk<.25)&(hard>0)&(D<30)).astype(np.uint8),np.ones((9,9),np.uint8))),(0,0),3)*.5; under=np.where(hard>0,cv2.GaussianBlur(cv2.dilate(halo,np.ones((11,11),np.uint8)),(0,0),2),halo)
        A=cv2.morphologyEx(hard.astype(np.float32),cv2.MORPH_CLOSE,np.ones((15,15),np.uint8)); q=pad(A); g=lambda v:np.clip((1-cv2.GaussianBlur(q,(0,0),w*v)[p:-p,p:-p])*2,0,1)*A
        O*=1-((g(.007)*.16+g(.024)*.26)*(.2+.8*cv2.GaussianBlur(np.clip((c-14)/12,0,1),(0,0),2))*(1-.8*beyond))[...,None]*np.float32([.72,.94,1.0]); al=cut+under*(1-cut); O=(O*cut[...,None]+np.float32([.36,.18,.1])*(under*(1-cut))[...,None])/np.maximum(al,1/255)[...,None]; al=(al*255).round().clip(0,255).astype(np.uint8)
    return np.dstack([(O*255).clip(0,255).round().astype(np.uint8)]+([al] if al is not None else []))
def shelf(items,wide,gap=4):
    """rows of pictures, the tallest first -> places and the size of the whole"""
    at={}; x=y=row=0
    for k,I in sorted(items,key=lambda t:-t[1].shape[0]):
        h,w=I.shape[:2]
        if x+w>wide: x,y,row=0,y+row+gap,0
        at[k]=(x,y); x+=w+gap; row=max(row,h)
    return at,y+row
def sheet(name,items,wide,q):
    at,H=shelf(items,wide); wide=max(at[k][0]+I.shape[1] for k,I in items); S=np.zeros((H,wide,4),np.uint8)
    for k,I in items: x,y=at[k]; S[y:y+I.shape[0],x:x+I.shape[1]]=I
    kb=save(name,S,q); print(name,S.shape[1::-1],len(items),f'{kb} KB'); return {k:f"p/{name}#{at[k][0]/wide:.5f},{at[k][1]/H:.5f},{I.shape[1]/wide:.5f},{I.shape[0]/H:.5f}" for k,I in items}
if 'hands' in what:
    L=[os.path.basename(f)[:-5] for f in glob.glob('w1/o/*.json')]; L.sort(key=lambda h:-F[h]); one,rest=L[:20],sorted(L[20:],key=lambda h:(W.get(h,{}).get('place','') ,h)); src={}
    place=lambda h:(lambda j:None if j.get('short') else j['at'])(json.load(open(f'w1/o/{h}.json')))
    for n,h in enumerate(one): I=small(toned(rgba(f'w1/o/{h}.png'),'H '+h,edge=True,at=place(h)),46/48); src[h]=f'p/tw-h{n:02}.webp'; print(h,F[h],I.shape[1::-1],save(f'tw-h{n:02}.webp',I,80),'KB')
    for n in range(0,len(rest),6): src.update(sheet(f'tw-g{n//6:02}.webp',[(h,small(toned(rgba(f'w1/o/{h}.png'),'H '+h,edge=True,at=place(h)),44/48)) for h in rest[n:n+6]],3700,78))
    for h in L: T.setdefault(h,{})['arm']={'src':src[h],**json.load(open(f'w1/o/{h}.json'))}
if 'ears' in what:
    E=json.load(open('e1/lobes.json')); L=sorted(E,key=lambda h:-F[h])
    for n in range(0,len(L),15): s=sheet(f'tw-e{n//15}.webp',[(h,rgba(f'e1/o/{h}.png')) for h in L[n:n+15]],1400,86); [T.setdefault(h,{}).__setitem__('lobe',{'src':s[h],**E[h]}) for h in L[n:n+15]]
if 'necks' in what:
    B=json.load(open('n1/busts.json')); MV=json.load(open('n1/moved.json')); base=cv2.imread('n1/bare3.png'); H,Wd=base.shape[:2]; print('her',save('tw-her.webp',toned(cv2.cvtColor(base,cv2.COLOR_BGR2RGB),'N bare3'),86),'KB'); c=(.28,.33,.54,.64); x0,y0,x1,y1=round(c[0]*Wd),round(c[1]*H),round((c[0]+c[2])*Wd),round((c[1]+c[3])*H); V={}
    for h in MV:
        I=cv2.imread(f'n1/on/{h}.png'); d=np.abs(I.astype(int)-base).max(2)>4; d=cv2.morphologyEx(d.astype(np.uint8),cv2.MORPH_OPEN,np.ones((2,2))); ys,xs=np.where(d); assert xs.min()>=x0-1 and xs.max()<=x1+1 and ys.min()>=y0-1 and ys.max()<=y1+1,(h,xs.min(),xs.max(),ys.min(),ys.max(),(x0,x1,y0,y1)); a=cv2.GaussianBlur(cv2.dilate(d,np.ones((7,7))).astype(np.float32),(0,0),1.3); V[h]=np.dstack([toned(cv2.cvtColor(I,cv2.COLOR_BGR2RGB),'N bare3'),(a*255).round().astype(np.uint8)])[y0:y1,x0:x1]
    L=sorted(V,key=lambda h:-F[h])
    for n in range(0,len(L),7):
        s=sheet(f'tw-n{n//7}.webp',[(h,V[h]) for h in L[n:n+7]],(x1-x0+4)*3,87)
        for h in L[n:n+7]: T.setdefault(h,{})['bust']={**B[h],'src':'p/tw-her.webp','over':{'src':s[h],'at':[round(x0/Wd,5),round(y0/H,5),round((x1-x0)/Wd,5),round((y1-y0)/H,5)]}}
    L=sorted([h for h in B if h not in MV],key=lambda h:-F[h])
    for n in range(0,len(L),4):
        it=[]
        for h in L[n:n+4]: i=R[h]['h']; f=f'../all/hs/{h}-{i}.png'; f=f'r25/n/{h}.png' if os.path.exists(f'r25/n/{h}.png') else f; I=cv2.imread(f if os.path.exists(f) else f'../stones/all/{h}__{i}.jpg'); I=cv2.resize(I,(860,round(860*I.shape[0]/I.shape[1])),interpolation=cv2.INTER_AREA); it.append((h,toned(cv2.cvtColor(I,cv2.COLOR_BGR2RGBA),'N '+h)))
        s=sheet(f'tw-m{n//4}.webp',it,1730,82); [T.setdefault(h,{}).__setitem__('bust',{**B[h],'src':s[h]}) for h in L[n:n+4]]
json.dump(T,open(J,'w'),separators=(',',':')); n=len(glob.glob(P+'tw-*')); print(len(T),'pieces,',n,'files,',sum(os.path.getsize(f) for f in glob.glob(P+'tw-*'))//1024,'KB')

import runpy; runpy.run_path('r25/hide.py')
