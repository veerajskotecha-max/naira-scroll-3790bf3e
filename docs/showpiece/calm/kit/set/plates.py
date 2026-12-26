"""The Molten bangle at the width the shop states, on a hand of natural size. In the shop's photo it is about 1.6 times too wide for her wrist: here its photographed plates are laid again, smaller and as many
more of them as fit, row by row (they lie like bricks), each from the place on the band where it stands; its two ends come along towards her wrist, the skin beside it closes up. Nothing is drawn.
   PYTHONPATH=py:set python3 set/plates.py      hi/true_molten-panel-bracelet.jpg  cut/molten-panel-bracelet-true-mask.png"""
import sys, os; sys.path[:0]=['py','set']
import numpy as np, cv2
from PIL import Image
from band import Band
from onto import fill
K='molten-panel-bracelet'
TU,TV=.64,.62                  # how much smaller, along and across
SL,SR=-172.,132.               # where her wrist ends under it, left and right
U0=-222.1; at=lambda xs: np.array([x/4.2+U0 for x in xs])     # (read off r11/flat.py, 4.2 dots for one of the photo)
# the gaps between the plates of each row, from the gap numbered so on; rows two and four lie half a plate further
ROWS=[(-4,at([345,455,595,752,925,1097,1262,1395])),(-5,at([283,380,510,662,837,1019,1190,1350,1472])),(-4,at([297,428,577,747,930,1113,1290,1437])),(-5,at([217,335,490,656,842,1023,1210,1395,1540])),(-4,at([240,392,563,745,930,1130,1335,1515]))]
EDGE=[-26.,-11.,4.5,19.5]      # between the rows, across the band
def make():
    I=np.asarray(Image.open(f'hi/full_{K}-worn.jpg').convert('RGB')); h,w=I.shape[:2]; M=np.asarray(Image.open(f'cut/{K}-mask.png').convert('L').resize((w,h),Image.LANCZOS)).copy(); b=Band(M.astype(np.float32)/255); H=b.half
    mu=b.uv(*[q.astype(float) for q in np.where(M>100)[::-1]])[0]; uL,uR=float(np.percentile(mu,.3)),float(np.percentile(mu,99.7));
    ph=[(np.arange(k,k+len(g))+(.5 if r%2 else 0),g) for r,(k,g) in enumerate(ROWS)]                # phase of every gap, where it is
    U=lambda r,p: np.interp(p,*ph[r])+np.where(p<ph[r][0][0],(p-ph[r][0][0])*(ph[r][1][1]-ph[r][1][0]),0)+np.where(p>ph[r][0][-1],(p-ph[r][0][-1])*(ph[r][1][-1]-ph[r][1][-2]),0)
    pL,pR=-4.,3.; vL,vR=SL+TU*(U(2,pL)-SL),SR+TU*(U(2,pR)-SR)                                          # from this gap of the middle row to that one the plates are laid anew
    q=np.linspace(vL,vR,2000); pm=np.linspace(pL,pR,2000); um=U(2,pm); pitch=np.gradient(um,pm); dens=1/(TU*np.interp(q,um,pitch)); c=np.concatenate([[0],np.cumsum((dens[1:]+dens[:-1])/2*np.diff(q))]); n=int(round(c[-1])); psi=c*n/c[-1]     # so many plates
    print('plates in a row: 7 before,',n,'now; the pitch exactly',round(c[-1],2))
    old=lambda p: np.interp(np.interp(p,psi,q),um,pm)                                                    # the phase photographed at that place
    where=lambda r,p: np.interp(p,psi,q)+TU*(U(r,old(p))-U(2,old(p)))                                      # the place of a new phase in row r
    ys,xs=np.where(M>40); r0=int(5*H); x0,x1,y0,y1=max(0,xs.min()-r0),min(w,xs.max()+r0),max(0,ys.min()-r0),min(h,ys.max()+r0); z=2
    X,Y=np.meshgrid((np.arange((x1-x0)*z)+.5)/z-.5+x0,(np.arange((y1-y0)*z)+.5)/z-.5+y0); u,v=b.uv(X,Y)
    av=np.abs(v); high=1.16*H; near=high*TV; far=3.4*H; g=np.where(av<near,av/TV,high+(av-near)*(far-high)/(far-near)); g=np.where(av>far,av,g); vs=np.sign(v)*g          # across: smaller up to its edge, then the skin comes along
    D=110.; fade=lambda t: (lambda t: t*t*(3-2*t))(np.clip(t,0,1)); keepon=fade((u-(uL-D))/D)*fade(((uR+D)-u)/D); vs=v+(vs-v)*keepon     # beyond its ends less and less
    row=np.digitize(vs,EDGE); us=u.copy(); grid=np.linspace(-1.5,n+1.5,(n+3)*60)
    for r in range(5):
        half=.5 if r%2 else 0.; on=row==r; lo,hi=(half-(1 if half else 0)),(n+half)                       # the plates of this row: the first and the last gap
        pl=lambda p: np.where(p<0,vL+(p)*TU*(U(r,pL)-U(r,pL-1)),np.where(p>n,vR+(p-n)*TU*(U(r,pR+.5)-U(r,pR))*2,0))
        pos=np.where((grid>=0)&(grid<=n),where(r,np.clip(grid,0,n)),0); L0,R0=where(r,0.),where(r,float(n))
        pos=np.where(grid<0,L0+grid*TU*(U(r,pL)-U(r,pL-1)),pos); pos=np.where(grid>n,R0+(grid-n)*TU*2*(U(r,pR+.5)-U(r,pR)),pos)
        p=np.interp(u[on],pos,grid); k=np.floor(p-half); f=p-half-k; mid=np.interp(k+half+.5,grid,pos)      # which plate, how far along it, and where its middle is
        have=np.arange(ph[r][0][0]-half,ph[r][0][-1]-half); cs=U(r,have+half+.5); s=have[np.abs(mid[:,None]-cs[None]).argmin(1)]; v1=U(r,s+half+f)
        a=u[on]; first,last=np.interp(lo,grid,pos),np.interp(hi,grid,pos)
        eL,eR=SL+TU*(uL-SL),SR+TU*(uR-SR)                                                                   # its new ends; beyond them back to where things are
        v1=np.where(a<first,SL+(a-SL)/TU,v1); v1=np.where(a>last,SR+(a-SR)/TU,v1); v1=np.where(a<eL,np.where(a<eL-D,a,uL+(a-eL)*(uL-eL+D)/D),v1); v1=np.where(a>eR,np.where(a>eR+D,a,uR+(a-eR)*(eR+D-uR)/D),v1); us[on]=v1
    x_,y_=b.xy(u,v); dx,dy=(X-x_).astype(np.float32),(Y-y_).astype(np.float32); xa,ya=b.xy(u,vs); xb,yb=b.xy(us,vs); xa,ya,xb,yb=xa+dx,ya+dy,xb+dx,yb+dy; on=np.clip((near*1.02-av)/(near*.07),0,1)[...,None].astype(np.float32)
    def through(P):
        P=P.astype(np.float32); s=lambda x,y: cv2.remap(P,x,y,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).reshape(*u.shape,-1)
        o=s(xa,ya)*(1-on)+s(xb,yb)*on; return cv2.resize(o,(x1-x0,y1-y0),interpolation=cv2.INTER_AREA).reshape(y1-y0,x1-x0,-1).clip(0,255)
    mask=M.copy(); mask[y0:y1,x0:x1]=through(M)[...,0].round().astype(np.uint8)
    # what is left of the old ends, beyond the new band: taken out, and filled from her skin beside it, not from the gold
    inside=cv2.resize((av<near*1.04).astype(np.float32),(x1-x0,y1-y0),interpolation=cv2.INTER_AREA); t=mask[y0:y1,x0:x1]; was=t.copy(); e=lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n))
    o=cv2.morphologyEx(((t>60)&(inside>.5)).astype(np.uint8),cv2.MORPH_OPEN,e(9)); n1,lab,st,_=cv2.connectedComponentsWithStats(o); keep=cv2.dilate((lab==1+st[1:,4].argmax()).astype(np.uint8),e(7))*(inside>.5)
    t[keep==0]=0; rest=cv2.dilate(((was>10)&(keep==0)).astype(np.uint8),e(7)); band=cv2.dilate((t>8).astype(np.uint8),e(9)); k=cv2.GaussianBlur((rest>0).astype(np.float32),(0,0),.8)[...,None]*(t<30)[...,None]
    # its last plate behind her wrist, left: it would hang in the air beside the narrower band. Where it was, her chest behind the arm goes on (nothing is taken from the arm or the band)
    z4=lambda q: (np.array(q)*16).round().astype(np.int32); last=np.zeros((h,w),np.uint8); cv2.fillPoly(last,[z4([(438.5,663.5),(446,664),(453,667.5),(450.5,675),(447.3,684),(444.6,687),(441.2,683),(439,674)])],255,cv2.LINE_8,4); arm=np.zeros((h,w),np.uint8); cv2.fillPoly(arm,[z4([(453,666),(450.8,675),(447.6,684),(444.8,687.5),(441,697),(470,697),(470,660)])],255,cv2.LINE_8,4); arm=np.maximum(arm,cv2.dilate((M>30).astype(np.uint8)*255,e(5)))
    def treat(P):
        q=P[640:710,420:480]; P=P.copy(); P[640:710,420:480]=fill(q,last[640:710,420:480],arm[640:710,420:480]).round().astype(np.uint8)
        out=P.copy(); out[y0:y1,x0:x1]=through(P).round().astype(np.uint8); p=out[y0:y1,x0:x1]; clean=fill(p,rest,band); p[:]=(p*(1-k)+clean*k).round().astype(np.uint8); return out
    return I,M,treat,mask,b,(x0+4,y0+4,x1-4,y1-4)
if __name__=='__main__':
    from onto import save
    I,M,treat,mask,b,box=make(); save(K,treat,mask,box); B=Band(mask.astype(np.float32)/255); print(f'band {2*b.half:.1f} dots before, {2*B.half:.1f} now')
