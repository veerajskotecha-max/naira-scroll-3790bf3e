"""Which way polished metal, enamel and pearls face: python3 lamp/round.py [keys]
   A photo of a mirror says nothing about its shape, so the outline of every rounded part is given by hand (read off enlarged photos, lamp/grid.py) and the part is
   blown up like a balloon inside it: at its rim it faces outwards, in its middle it faces us.  R,G: which way; B: how well it throws the light back (under 1/2, as in maps.py).
   ->  lamp/out/<key>-lamp.webp  (the glints of maps.py stay)"""
import sys, os, json; sys.path[:0]=['S/trial/py','S/trial/lamp']
import numpy as np, cv2
from scipy import ndimage as nd, sparse
from scipy.sparse.linalg import spsolve
from PIL import Image
from facets import load
OUT='S/trial/lamp/out/'
W=644
yy=xx=None
def poly(q,H):
    m=np.zeros((H,W),np.uint8); cv2.fillPoly(m,[np.round(np.array(q,np.float64)*[W,H]*16).astype(np.int32)],1,shift=4); return m>0
right=lambda c:c+[(1.3,c[-1][1]),(1.3,1.3) if c[-1][1]>.7 else (1.3,c[-1][1]),(1.3,c[0][1])]
def blow(m):
    """height of a balloon in this outline, and its slope as the way it faces"""
    ids=-np.ones(m.shape,int); n=m.sum(); ids[m]=np.arange(n); y,x=np.nonzero(m); rows,cols,vals=[np.arange(n)],[np.arange(n)],[np.full(n,4.)]
    for dy,dx in ((0,1),(0,-1),(1,0),(-1,0)):
        Y,X=y+dy,x+dx; ok=(Y>=0)&(Y<m.shape[0])&(X>=0)&(X<m.shape[1]); j=np.where(ok,ids[np.clip(Y,0,m.shape[0]-1),np.clip(X,0,m.shape[1]-1)],-1)
        # where the photo ends the part goes on
        cut=~ok; vals[0]=vals[0]-cut; k=j>=0; rows.append(np.arange(n)[k]); cols.append(j[k]); vals.append(np.full(k.sum(),-1.))
    u=spsolve(sparse.csr_matrix((np.concatenate(vals),(np.concatenate(rows),np.concatenate(cols))),(n,n)),np.full(n,4.)); U=np.zeros(m.shape); U[m]=u
    h=np.sqrt(np.maximum(U,0)); big=nd.distance_transform_edt(~m,return_distances=False,return_indices=True); hh=cv2.GaussianBlur(h[tuple(big)].astype(np.float32),(0,0),.8)
    gx,gy=cv2.Sobel(hh,cv2.CV_32F,1,0,ksize=3)/8,cv2.Sobel(hh,cv2.CV_32F,0,1,ksize=3)/8; s=np.sqrt(1+gx*gx+gy*gy); return -gx/s,-gy/s
def slopes(rgb,al,s=2.2):
    """the photo's own fine relief: ribs, the hollows of a pearl"""
    l=rgb@np.array([.299,.587,.114],np.float32); l=cv2.resize(l,(W,round(l.shape[0]*W/l.shape[1])),interpolation=cv2.INTER_AREA); d=cv2.GaussianBlur(l,(0,0),s)-cv2.GaussianBlur(l,(0,0),s*4)
    gx,gy=cv2.Sobel(d,cv2.CV_32F,1,0,ksize=3),cv2.Sobel(d,cv2.CV_32F,0,1,ksize=3); q=np.quantile(np.hypot(gx,gy),.97)+1e-6; return np.clip(gx/q,-1,1),np.clip(gy/q,-1,1)
# the polished ovals of the bangle: middle, half axes, turn in degrees
PADS=[(.202,.344,.042,.048,-15),(.332,.3727,.066,.048,15),(.502,.3937,.08,.049,8),(.709,.410,.091,.050,3),(.94,.411,.097,.051,0),(.160,.404,.03,.055,-10),(.263,.4387,.055,.048,25),(.415,.4657,.073,.048,13),(.604,.4897,.086,.050,5),(.825,.50,.096,.050,2),(1.045,.50,.09,.05,0),
 (.208,.50,.042,.048,30),(.333,.5347,.066,.049,17),(.502,.5617,.08,.050,8),(.712,.582,.092,.050,3),(.943,.584,.097,.051,0),(.157,.572,.03,.055,-10),(.265,.596,.055,.049,28),(.416,.630,.073,.050,14),(.604,.659,.087,.051,6),(.826,.671,.096,.051,2),(1.045,.672,.09,.05,0),
 (.211,.658,.043,.047,35),(.335,.695,.066,.050,18),(.503,.728,.081,.050,8),(.713,.7506,.093,.051,3),(.941,.7554,.097,.052,1)]
PEARLS=[(.42,.765,.125,.145),(.515,.105,.085,.075),(.465,.195,.095,.065),(.445,.32,.085,.085),(.725,.39,.105,.075),(.895,.325,.09,.07),(1.0,.22,.05,.07)]
def dome(H,A):
    inner=[(.55,.125),(.585,.150),(.62,.162),(.655,.155),(.672,.165),(.695,.21),(.712,.27),(.722,.33),(.725,.41),(.715,.48),(.695,.55),(.665,.61),(.635,.665),(.60,.70),(.57,.713),(.54,.721),(.51,.721),(.48,.708),(.455,.69),(.43,.66),(.40,.60),(.45,.60),(.50,.55),(.55,.45),(.56,.30),(.54,.18)]
    post=[(.452,.10),(.458,.14),(.472,.175),(.52,.16),(.555,.155),(.60,.178),(.63,.165),(.645,.12),(.61,.085),(.57,.095),(.53,.07),(.48,.08)]
    return [(A&~poly(inner,H)&~poly(post,H),1.,.30),(A&poly(inner,H)&~poly(post,H),-.62,-.25),(A&poly(post,H),1.,0)],(.5,.48),.36
def mono(H,A):
    a=[(.485,.188),(.44,.205),(.40,.235),(.37,.28),(.345,.33),(.325,.385),(.31,.44),(.30,.50),(.2995,.56),(.302,.62),(.312,.67),(.33,.715),(.355,.755),(.385,.783),(.41,.80)]
    b=[(.513,.196),(.475,.225),(.45,.255),(.425,.30),(.405,.35),(.39,.40),(.38,.45),(.375,.51),(.374,.57),(.378,.63),(.39,.685),(.41,.735),(.435,.775),(.46,.80)]
    c=[(.54,.198),(.51,.225),(.48,.265),(.455,.31),(.435,.36),(.42,.41),(.405,.47),(.40,.53),(.40,.59),(.405,.65),(.42,.705),(.445,.755),(.475,.79),(.50,.812)]
    d=[(.607,.222),(.58,.25),(.555,.285),(.53,.33),(.51,.38),(.495,.43),(.483,.49),(.478,.55),(.478,.61),(.485,.665),(.50,.72),(.525,.77),(.56,.812)]
    inner=[(.545,.47),(.532,.56),(.527,.62),(.53,.66),(.545,.70),(.565,.73),(.59,.745),(.62,.735),(.65,.71),(.68,.66),(.70,.60),(.715,.53),(.715,.47),(.70,.45),(.66,.435),(.60,.435),(.565,.45)]
    post=[(.59,.205),(.612,.225),(.72,.19),(.72,.14),(.68,.14)]
    m=[poly(right(q),H) for q in (a,b,c,d)]; i,p=poly(inner,H),poly(post,H); A0=A&~p
    return [(A0&~m[0]&~i,1.,.42),(A0&m[0]&~m[1]&~i,1.,.42),(A0&m[1]&~m[2]&~i,1.,.42),(A0&m[2]&~m[3]&~i,1.,.42),(A0&m[3]&~i,1.,.42),(A0&i,-.6,-.2),(A&p,1.,0)],(.55,.5),.31
def kiss(H,A):
    L=[(-.02,.35),(.10,.395),(.245,.43),(.275,.452),(.305,.47),(.345,.50),(.385,.545),(.415,.585),(.42,.60),(.38,.605),(.34,.618),(.31,.628),(.245,.62),(.10,.605),(-.02,.58)]
    R=[(.545,.575),(.575,.55),(.61,.525),(.65,.50),(.70,.483),(.745,.478),(.80,.48),(.90,.47),(1.02,.46),(1.02,.66),(.90,.662),(.79,.668),(.75,.665),(.71,.66),(.66,.645),(.61,.62),(.57,.595)]
    M=[(.385,.45),(.47,.455),(.57,.468),(.52,.50),(.495,.515),(.47,.512),(.43,.482)]
    far=poly([(-.1,-.1),(1.1,-.1),(1.1,.365),(-.1,.365)],H); l,r,m=[poly(q,H) for q in (L,R,M)]
    return [(A&far,1.,0),(A&~far&l,1.,0),(A&~far&r&~l,1.,0),(A&~far&m&~l&~r,1.,0),(A&~far&~l&~r&~m,1.,0)],(.5,.5),1.
KEYS={'bold-dome-huggies':(dome,.10),'monochrome-enamel-hoops':(mono,.08),'kiss-knot-bangle':(kiss,.55),'molten-panel-bracelet':(None,.05),'pearl-legacy-necklace':(None,.32)}
def make(k):
    global yy,xx
    rgb,al=load(k); H=round(al.shape[0]*W/al.shape[1]); a=cv2.resize(al,(W,H),interpolation=cv2.INTER_AREA); small=cv2.resize(rgb,(W,H),interpolation=cv2.INTER_AREA)
    A=a>.5; yy,xx=np.mgrid[0:H,0:W].astype(np.float32); X,Y=(xx+.5)/W,(yy+.5)/H; nx,ny=np.zeros((H,W),np.float32),np.zeros((H,W),np.float32); lum=small@np.array([.299,.587,.114],np.float32); hot=np.clip(.62+.5*(lum-.35),.45,1)
    f,fine=KEYS[k]; sx,sy=slopes(rgb,al)
    if f:
        parts,(cx,cy),R=f(H,A); seen=np.zeros((H,W),bool)
        for m,way,along in parts:
            # crumbs of a part, cut off by a neighbour, belong to nobody
            lab,n=nd.label(m); 
            for i in range(1,n+1):
                q=lab==i
                if q.sum()<60: continue
                gx,gy=blow(q); r=np.hypot(X-cx,Y-cy)+1e-6; nx[q]=(way*gx+along*np.clip((X-cx)/R,-1,1))[q]; ny[q]=(way*gy+along*np.clip((Y-cy)/R,-1,1))[q]; seen|=q
        i=nd.distance_transform_edt(~seen,return_distances=False,return_indices=True); nx,ny=nx[tuple(i)],ny[tuple(i)]
        if k=='kiss-knot-bangle': hot=np.where(Y<.365,hot*.35,hot)
        if k=='bold-dome-huggies': hot=np.clip(hot*1.05,0,1)
    elif k=='molten-panel-bracelet':
        best=np.full((H,W),9.,np.float32); rs=np.random.RandomState(4)
        for (cx,cy,rx,ry,t) in PADS:
            t=np.radians(t); u,v=X-cx,Y-cy; p,q=(u*np.cos(t)+v*np.sin(t))/rx,(-u*np.sin(t)+v*np.cos(t))/ry; d=np.hypot(p,q); m=d<np.minimum(best,1.12); best=np.where(d<best,d,best)
            # every pad is a little mirror that lies in its own way; only its rim is round
            tx,ty=(rs.rand(2)-.5)*.5; g=np.clip(d,0,1)**5*.95/np.maximum(d,1e-3); dx,dy=(p*np.cos(t)-q*np.sin(t)),(p*np.sin(t)+q*np.cos(t)); flat=.16
            nx=np.where(m,tx+dx*(g+flat),nx); ny=np.where(m,ty+dy*(g+flat),ny)
        hot=np.where(best<1.02,np.clip(hot+.1,0,1),hot*.45); far=json.load(open('near.json'))[k]; hot=np.where(poly(far,H),hot,hot*.3)
    else:
        best=np.full((H,W),9.,np.float32); own=np.zeros((H,W),int); mx,mn=small.max(-1),small.min(-1); gold=cv2.GaussianBlur(((mx-mn)/np.maximum(mx,.05)>.34).astype(np.float32),(0,0),2)>.5
        gold&=~((Y<.2)&(X>.5))
        for i,(cx,cy,rx,ry) in enumerate(PEARLS): d=np.hypot((X-cx)/rx,(Y-cy)/ry); own=np.where(d<best,i+1,own); best=np.minimum(d,best)
        for i in range(1,len(PEARLS)+1):
            q=A&~gold&(own==i)
            if q.sum()>60: gx,gy=blow(q); nx[q],ny[q]=gx[q],gy[q]
        q=A&gold; gx,gy=blow(q); nx[q],ny[q]=gx[q],gy[q]
    nx,ny=nx+fine*sx,ny+fine*sy
    if k=='pearl-legacy-necklace':                                                    # the strand goes out of focus as it goes away: so does its shape
        t=np.clip((.36-Y)/.14,0,1)*(X<.70); nx,ny=[v*(1-t)+cv2.GaussianBlur(v.astype(np.float32),(0,0),W*.013)*t for v in (nx,ny)]; hot=hot*(1-.25*t)
    l=np.hypot(nx,ny); s=np.minimum(1,.98/np.maximum(l,1e-6)); nx,ny=[cv2.GaussianBlur((v*s).astype(np.float32),(0,0),.7) for v in (nx,ny)]
    out=np.stack([nx*.5+.5,ny*.5+.5,np.clip(hot,0,1)*.46],-1); no=nd.binary_dilation(a>.02,iterations=4)==0; out[no]=(.5,.5,0)
    f=OUT+k+'-lamp.webp'; Image.fromarray((np.clip(out,0,1)*255+.5).astype(np.uint8),'RGB').save(f,quality=90,method=6); print(k,(W,H),os.path.getsize(f)//1024,'KB')
    return nx,ny,hot,a,small
def show(k,nx,ny,hot,a,small,file):
    """what the lamp would do, at six places"""
    H=a.shape[0]; o=[]
    for lx,ly in ((.3,.3),(.5,.35),(.7,.3),(.3,.65),(.5,.6),(.75,.65)):
        r=.23; dx,dy=(lx-(xx+.5)/W)/r,(ly-(yy+.5)/H)*(H/W)/r; r2=dx*dx+dy*dy; ex,ey=nx-dx*.9,ny-dy*.9; s=ex*ex+ey*ey; wide=np.exp(-r2*.28); sheen=hot*(np.exp(-s*9)*.55+np.exp(-s*70)*.9)*wide
        c=small*(1-(1-np.exp(-r2*.5))*.5)[...,None]+sheen[...,None]*(small*.9+np.array([1,.94,.80],np.float32)*.45); top=c.max(-1,keepdims=True); c=np.where(top>.9,c/top*(1-.1*np.exp(-(top-.9)*10)),c)*a[...,None]+.09*(1-a[...,None]); o.append(c)
    n=np.stack([nx*.5+.5,ny*.5+.5,np.full_like(nx,.8)],-1)*a[...,None]; Image.fromarray((np.clip(np.vstack([np.hstack(o[:3]+[n]),np.hstack(o[3:]+[np.repeat(hot[...,None],3,-1)*a[...,None]])]),0,1)*255).astype(np.uint8)).save(file,quality=86)
if __name__=='__main__':
    for k in sys.argv[1:] or KEYS: show(k,*make(k),f'S/trial/r7/ck/round-{k[:6]}.jpg')
