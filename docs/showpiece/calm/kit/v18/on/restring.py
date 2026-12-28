"""A bracelet of links whose own worn photo shows it too large: its links taken out of that photo one by one and strung again on her wrist at their stated size, with as many more as then fit.
PYTHONPATH=py:on python3 on/restring.py [handles] -> on/w0/<h>.png + .json, -j.png (the piece alone)"""
import sys,json,cv2,numpy as np
sys.path[:0]=['on','py']; ARG=sys.argv[1:]; sys.argv=sys.argv[:1]
import brace as Z
K=50.; S=4
P={}
P['prism-riviere-bracelet']=dict(photo=2,pitch=.785,stone=(.51,.475),px=36.,v0=.27,drop=.60,lean=-.02,a=2.93,b=2.1,clear=.75,
  links=dict( # the stone's four corners (top left, top right, low right, low left), the outline of the whole link
    A=([(424,716),(431,717),(412,748),(405,748)],[(422,712),(432,714),(428,721),(423,731),(419,741),(419,748),(427,753),(425,759),(418,768),(410,783),(405,777),(402,768),(400,759),(404,749),(405,741),(410,731),(415,721)]),
    B=([(439,712),(463,711),(451,740),(424,736)],[(433,710),(440,705.5),(450,704),(462,705.5),(470,710),(474,717),(471,726),(467,734),(462,745),(457,755),(449,758),(436,758),(426,753),(419,748),(418.5,740),(422,730),(427,719)]),
    C=([(479,717),(508,728),(493,751),(464,743)],[(477,713),(484,710.5),(493,711),(504,715),(513,719),(519,726),(519.5,735),(516,743),(511,752),(505,763),(499,770),(490,770.5),(479,766),(468,761),(459,756),(457.5,747),(460,738),(466,728),(472,719)]),
    D=([(526,741),(559,756),(540,781),(513,765)],[(523,735),(530,732),(538,733),(548,738),(557,745),(564,750.5),(567.5,758),(566,765.5),(561,775),(554,786.5),(549,794),(542,797.5),(533,797),(523,791),(512,782),(504,775),(503,767),(506,757),(512,747),(518,739)]),
    E=([(577,770),(606,791),(588,818),(561,798)],[(571,768),(578,765),(586,765.5),(595,771.5),(605,779),(612,787),(611.5,795),(607,804),(600,815),(594,826),(588,831),(578,830.5),(568,825),(558,817),(550,809),(549,800),(552,791),(559,781),(565,773)]),
    F=([(621,807),(646,829),(629,853),(604,834)],[(611,803),(618,799.5),(626,800),(634,805.5),(642,813),(649,821),(650,829),(646,838),(640,848),(634,858),(628,863),(619,863.5),(609,858),(600,849),(592,841),(589.5,832),(593,824),(599,814),(605,807)]),
    G=([(657,848),(673,864),(657,889),(641,872)],[(650,838),(657,835),(665,837.5),(672,845),(677,855),(679,864),(675,872),(669,882),(663,892),(657,897.5),(648,897),(640,890),(632,881),(625,873),(624,865),(628,858),(635,856),(643,846)]),
    H=([(676,882),(683,889),(671,915),(662,909)],[(671,873),(678,868.5),(683,871),(685,880),(688,890),(689,899),(685,909),(678,918),(668,924),(657,922),(651,914),(649,903),(655,897),(662,892),(668,882)])),
  row='ABCDEFDEFGH')
def go(h):
    p=P[h]; I=cv2.imread(f"on/full/{h}~{p['photo']}.jpg").astype(np.float32); BOTH=Z.BOTH; H0,W0=Z.HA.shape; CD,UD,ND=Z.CD,Z.UD,Z.ND
    # the wrist's round: where along it each link lies, how far it is turned from us
    f=np.linspace(-np.pi/2,np.pi/2,4001); ds=np.hypot(p['a']*np.cos(f),p['b']*np.sin(f)); s=np.concatenate([[0],np.cumsum((ds[1:]+ds[:-1])/2*np.diff(f))]); s-=s[-1]/2
    n=len(p['row']); L=[]; O=np.zeros((H0*0+1,1))
    def at(si):
        e=np.clip(si,s[0],s[-1]); fi=np.interp(e,s,f); x=p['a']*np.sin(fi); z=np.cos(fi); th=np.arctan2(p['b']*np.sin(fi),p['a']*np.cos(fi)); v=p['v0']+p['lean']*x-p['drop']*(1-z); return x,v,th
    ld,rd=float(np.polyval(Z.DL,0)),float(np.polyval(Z.DR,0)); mid=(ld+rd)/2
    x0,y0,x1,y1=int(CD[0]-5*K),int(CD[1]-4.6*K),int(CD[0]+5*K),int(CD[1]+4.8*K); w,hh=(x1-x0)*S,(y1-y0)*S; pic=np.zeros((hh,w,3),np.float32); al=np.zeros((hh,w),np.float32); gem=np.zeros((hh,w),np.float32)
    def img(x,v): q=CD+(ND*(x+mid)+UD*v)*K; return (q-[x0,y0])*S
    # what joins them, in their own shade
    path=np.float32([img(*at(q)[:2]) for q in np.linspace(-(n-1)/2*p['pitch'],(n-1)/2*p['pitch'],80)]); cv2.polylines(al,[np.round(path*16).astype(np.int32)],False,1.,int(p.get('wire',.20)*K*S),cv2.LINE_AA,4); pic[:]=np.float32(p.get('joint',[92,90,94]))
    order=sorted(range(n),key=lambda i:-abs(i-(n-1)/2))
    for i in order:
        q4,poly=p['links'][p['row'][i]]; q4=np.float32(q4); poly=np.float32(poly); si=(i-(n-1)/2)*p['pitch']; x,v,th=at(si); e=.02; xa,va,_=at(si-e); xb,vb,_=at(si+e); d=np.array([xb-xa,vb-va]); c=max(np.hypot(*d)/(2*e),1e-3); d=d/max(np.hypot(*d),1e-6)
        sw,sh=p['stone']; W=max(np.cos(th),.16)*sw; up=np.array([0,1.])*.55+np.array([-d[1],d[0]])*.45; up/=np.hypot(*up)
        if p['row'][i] in 'AH': # seen from the side: as it is, only smaller
            cen=q4.mean(0); r=sw*K*S/p['px']; g=np.radians(p.get('turn',2.5)); R=r*np.array([[np.cos(g),-np.sin(g)],[np.sin(g),np.cos(g)]]); M=np.zeros((2,3)); M[:,:2]=R; M[:,2]=img(x+np.sign(x)*.02,v)-R@cen
        else:
            C=np.array([x,v]); T=np.float32([img(*(C+a*d*W/2+b*up*sh/2)) for a,b in ((-1,1),(1,1),(1,-1),(-1,-1))]); A=np.hstack([q4,np.ones((4,1),np.float32)]); M=np.linalg.lstsq(A,T,rcond=None)[0].T
        m=np.zeros(I.shape[:2],np.uint8); m=cv2.fillPoly(np.zeros((I.shape[0]*4,I.shape[1]*4),np.uint8),[np.round(poly*4).astype(np.int32)],255,cv2.LINE_AA) if 0 else None
        pt=(np.hstack([poly,np.ones((len(poly),1))])@M.T).astype(np.float32); k=len(pt); t=np.linspace(0,k,k*8,endpoint=False); ii=np.floor(t).astype(int); fr=(t-ii)[:,None]; g_=lambda o:pt[(ii+o)%k]; sm=.5*((2*g_(0))+(-g_(-1)+g_(1))*fr+(2*g_(-1)-5*g_(0)+4*g_(1)-g_(2))*fr**2+(-g_(-1)+3*g_(0)-3*g_(1)+g_(2))*fr**3)
        a=cv2.fillPoly(np.zeros((hh,w),np.float32),[np.round(sm*16).astype(np.int32)],1.,cv2.LINE_AA,4); a=cv2.GaussianBlur(a,(0,0),1.6); X=cv2.warpAffine(I,M.astype(np.float32),(w,hh),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
        sq=(np.hstack([q4,np.ones((4,1))])@M.T).astype(np.float32); g1=cv2.fillPoly(np.zeros((hh,w),np.float32),[np.round(sq*16).astype(np.int32)],1.,cv2.LINE_AA,4); pic=pic*(1-a[...,None])+X*a[...,None]; al=np.maximum(al,a); gem=gem*(1-a)+g1*a
    dn=lambda Q:cv2.resize(Q,None,fx=1/S,fy=1/S,interpolation=cv2.INTER_AREA); aj=dn(al); C=dn(pic*al[...,None])/np.maximum(aj,1e-3)[...,None]; gem=dn(gem)
    l=Z.lab(C); k=np.clip(1-cv2.GaussianBlur(gem,(0,0),.8)*1.2,0,1)*p['clear']; l[...,1]*=1-k; l[...,2]=l[...,2]*(1-k)-1.*k; l[...,0]=np.clip(l[...,0]*1.03+2*k,0,100); C=cv2.cvtColor(l.astype(np.float32),cv2.COLOR_LAB2BGR).clip(0,1)*255; C=(C+(C-cv2.GaussianBlur(C,(0,0),.9))*.35).clip(0,255)
    D=BOTH[y0:y1,x0:x1]; pad=max(0,(y1-y0)-len(D)); D=np.vstack([D,np.repeat(D[-1:],pad,0)]) if pad else D; ha=np.zeros((y1-y0,x1-x0),np.float32); q=Z.HA[y0:y1,x0:x1]; ha[:q.shape[0],:q.shape[1]]=q
    sh=lambda dx,dy,sg:cv2.GaussianBlur(cv2.warpAffine(aj,np.float32([[1,0,dx*K],[0,1,dy*K]]),aj.shape[::-1]),(0,0),sg*K); shade=1-(1-sh(-.05,.09,.07)*.42)*(1-sh(-.10,.22,.17)*.30); dark=np.float32([.92,.80,.66]) # what is left of blue, green, red is least in blue
    rr=1-shade[...,None]*np.float32([1.12,1.0,.86])*ha[...,None]; out=C*aj[...,None]+D*rr*(1-aj)[...,None]; df=np.abs(out-D).max(2); mk=cv2.GaussianBlur(cv2.dilate(((df>3.)&(aj<.5)).astype(np.uint8),np.ones((3,3),np.uint8)).astype(np.float32),(0,0),1.6); mk=np.maximum(np.clip(mk*1.4,0,1)*(ha>.5),aj); ys,xs=np.where(mk>.02); b=(xs.min(),ys.min(),xs.max()+1,ys.max()+1); O=np.dstack([out,mk*255])[b[1]:b[3],b[0]:b[2]].clip(0,255).round().astype(np.uint8)
    cv2.imwrite(f'on/w0/{h}.png',O); cv2.imwrite(f'on/w0/{h}-j.png',np.dstack([C,aj*255])[b[1]:b[3],b[0]:b[2]].clip(0,255).round().astype(np.uint8)); json.dump({'at':(x0+int(b[0]),y0+int(b[1])),'size':O.shape[1::-1]},open(f'on/w0/{h}.json','w')); print(h,O.shape,(x0+int(b[0]),y0+int(b[1])),'wrist',round(rd-ld,2),'middle',round(mid,2))
if __name__=='__main__':
    for h in ARG or P: go(h)
