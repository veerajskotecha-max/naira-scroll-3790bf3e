"""One small picture per close-up that tells the lamp how each facet faces.
R,G: which way it is tilted. B over 1/2: a facet, and how strongly it flashes; under 1/2: metal, and how bright its own light is."""
import sys,json,os; sys.path.insert(0,'S/trial/py')
import cv2, numpy as np
from PIL import Image
from scipy import ndimage as nd
from facets import load,segments
OUT='S/trial/lamp/out/'; os.makedirs(OUT,exist_ok=True)
#        key: (stones? rule, h, width of the map)
GOLD=lambda r,g,b:((r>g*1.04)&(g>b*1.12)&((r-b)>.13))
ALL={'navy':'gold','silver':'all','petite-bow-studs':'all','prism-pear-drop-hoops':'prism','bold-nocturne-drops':'gold','heart-solitaire-huggies':'gold','emerald-deco-hoops':'deco','two-tone-heart-snake-chain':'hearts','lilac-papillon-ring':'gold','emerald-carre-bracelet':'gold',
 'bold-dome-huggies':'none','monochrome-enamel-hoops':'none','pearl-legacy-necklace':'none','molten-panel-bracelet':'none','kiss-knot-bangle':'none'}
WIDE={'navy':1288,'silver':1288,'emerald-deco-hoops':966,'two-tone-heart-snake-chain':966,'bold-nocturne-drops':966,'heart-solitaire-huggies':966,'emerald-carre-bracelet':860,'lilac-papillon-ring':860}
LEAST={'lilac-papillon-ring':26,'petite-bow-studs':26,'bold-nocturne-drops':26,'two-tone-heart-snake-chain':40}
def tidy(m,al,least):
    """scraps go to the facets round them, and every outline is drawn straighter"""
    for _ in range(3):
        ids=np.arange(m.max()+1); area=np.bincount(m.ravel(),minlength=len(ids)); small=(area<least)[m]&(m>0)
        if not small.any(): break
        idx=nd.distance_transform_edt(small|(m==0),return_distances=False,return_indices=True); q=m[tuple(idx)]; q[al<=.4]=0; m=np.where(small,q,m)
    k=m.max()+1; rs=np.random.RandomState(5).permutation(k)+1; back=np.zeros(k+1,np.int32); back[rs]=np.arange(k); q=rs[m].astype(np.float32)
    for _ in range(6): q=cv2.medianBlur(q,5)
    m=back[q.astype(np.int32)]; m[al<=.4]=0
    _,m=np.unique(m,return_inverse=True); m=m.reshape(al.shape)
    return m if (m[al<=.4]==0).all() else m
def make(key,rule,wide=None):
    wide=wide or WIDE.get(key,644)
    rgb,al=load(key); H,W=al.shape
    lum=rgb@np.array([.299,.587,.114],np.float32)
    r,g,b=[cv2.GaussianBlur(rgb[...,i],(0,0),2) for i in range(3)]
    metal=np.ones_like(al,bool) if rule=='none' else np.zeros_like(al,bool) if rule=='all' else GOLD(r,g,b)
    if rule=='prism':
        # the yellow stone is as yellow as gold: it is where it is
        yy,xx=np.mgrid[0:H,0:W]; metal&=~((yy>.70*H)&(xx>.38*W)&(xx<.62*W))
    if rule=='deco':
        # silver and clear stones have the same colour: here the stones are where they are
        c=np.zeros((H,W),np.uint8)
        for q in ([(.3052,.4248),(.3197,.4089),(.3248,.4001),(.4801,.4473),(.4787,.4633),(.4888,.4727),(.5048,.4684),(.5186,.4655),(.5171,.6483),(.5048,.6556),(.4888,.6556),(.4787,.6716),(.4177,.6614),(.3168,.6382),(.2922,.606),(.2905,.437)],
                  [(.6514,.4983),(.6757,.478),(.6909,.44),(.7999,.4172),(.8607,.4071),(.8708,.44),(.89,.4527),(.89,.6426),(.8683,.6603),(.7973,.6705),(.6909,.6831),(.6859,.6578),(.6494,.6477)],
                  [(.537,.447),(.632,.447),(.632,.655),(.537,.655)],[(.9,.43),(.952,.41),(.952,.605),(.9,.605)],[(.236,.39),(.283,.41),(.287,.6),(.243,.575)],[(.137,.30),(.2,.29),(.222,.37),(.226,.565),(.2,.555),(.14,.47)],[(.972,.385),(1,.4),(1,.6),(.972,.595)]):
            cv2.fillPoly(c,[np.array([(x*W,y*H) for x,y in q],np.int32)],1)
        metal=c==0
    if rule=='hearts':
        # two hearts are set with stones, the others are polished metal
        yy,xx=np.mgrid[0:H,0:W]; f=xx/W; metal|=~(((f>.125)&(f<.385))|((f>.612)&(f<.872)))
    if rule!='none':
        metal=nd.binary_opening(metal,iterations=2); metal=nd.binary_closing(metal,iterations=2)
    m,n,_=segments(rgb,al)
    m=tidy(m,al,LEAST.get(key,90))
    ids=np.arange(1,m.max()+1)
    # how smooth the outline of each is: a facet has straight sides, a scrap of glare has not
    edge=np.zeros(m.shape,bool); edge[1:]|=m[1:]!=m[:-1]; edge[:,1:]|=m[:,1:]!=m[:,:-1]
    around=nd.sum(edge,m,ids); full=nd.sum(np.ones_like(m),m,ids); round_=np.clip(3.4*np.sqrt(np.maximum(full,1))/np.maximum(around,1),0,1)
    area=nd.sum(np.ones_like(m),m,ids); mshare=nd.mean(metal,m,ids); light=nd.mean(lum,m,ids); solid=nd.mean(al,m,ids)
    rs=np.random.RandomState(11)
    k=len(ids); ang=rs.rand(k)*2*np.pi; rad=np.sqrt(rs.rand(k))
    nx,ny=np.cos(ang)*rad,np.sin(ang)*rad
    strong=np.clip(1.15-np.log10(np.maximum(area,20))/6,.45,1)*(.72+.28*rs.rand(k))
    strong*=np.clip((round_-.28)/.42,.25,1)
    isfacet=(mshare<.5)&(solid>.93)
    lut=np.zeros((k+1,3),np.float32); lut[1:,0]=nx*.5+.5; lut[1:,1]=ny*.5+.5; lut[0,:2]=.5
    lut[1:,2]=np.where(isfacet,.5+.5*strong,0)
    out=lut[m]
    # a facet throws its light back from its middle: towards its rim it fades, so no flash looks torn out
    rim=np.zeros(m.shape,bool); a=m[1:]!=m[:-1]; rim[1:]|=a; rim[:-1]|=a; a=m[:,1:]!=m[:,:-1]; rim[:,1:]|=a; rim[:,:-1]|=a
    d=nd.distance_transform_edt(~rim); far=np.concatenate([[1],nd.maximum(d,m,ids)]); fm=out[...,2]>.5; out[fm,2]=.5+(out[fm,2]-.5)*np.clip((d+.6)/np.clip(far*.62,1.2,3.2)[m],.12,1)[fm]
    # metal: its own highlights, soft; and which way it faces from the slope of its light
    s=cv2.GaussianBlur(lum,(0,0),7); gx=cv2.Sobel(s,cv2.CV_32F,1,0,ksize=5); gy=cv2.Sobel(s,cv2.CV_32F,0,1,ksize=5)
    q=np.quantile(np.hypot(gx,gy)[al>.9],.95); fx=np.clip(gx/q,-1,1); fy=np.clip(gy/q,-1,1)
    me=~np.concatenate([[False],isfacet])[m]&(al>.93)
    hot=np.clip((cv2.GaussianBlur(lum,(0,0),1.2)-.22)/.7,0,1)**1.4
    out[me,0]=(fx*.5+.5)[me]; out[me,1]=(fy*.5+.5)[me]; out[me,2]=(hot*.46)[me]
    out[al<.93]=(.5,.5,0)
    # where a camera would see a star: on the large facets that throw most light, and on the sharpest lights of the metal
    cy,cx=np.array(nd.center_of_mass(np.ones_like(m),m,ids)).T; spots=[]
    score=strong*np.sqrt(np.minimum(area,1200))*isfacet*(round_>.42)*(far[1:]>2.2)
    def spread(cand,gap,n):
        got=[]
        for sc,x,y,*r in sorted(cand,reverse=True):
            if len(got)>=n: break
            if all((x-a[1])**2+(y-a[2])**2>gap*gap for a in got): got.append((sc,x,y,*r))
        return got
    for sc,x,y,i in spread([(score[i],cx[i],cy[i],i) for i in np.nonzero(score>0)[0]],W*.03,64): spots.append((x/W,y/H,nx[i],ny[i],min(1,.55+strong[i]*.5)))
    fine=cv2.GaussianBlur(lum,(0,0),2.5); peak=fine-cv2.GaussianBlur(lum,(0,0),16); top=(nd.maximum_filter(peak,25)==peak)&me&(fine>.8)&(peak>.16)
    for sc,x,y,yy_,xx_ in spread([(peak[y,x],x,y,y,x) for y,x in np.argwhere(top)],W*.075,12): spots.append((x/W,y/H,fx[yy_,xx_],fy[yy_,xx_],-min(1,.35+1.6*sc)))
    json.dump([round(float(v),3) for s_ in spots for v in s_],open(OUT+key+'-glints.json','w'))
    h=round(wide*H/W)
    # every dot takes the facet that lies in it, no mixtures; metal is smooth and needs few steps
    sm=cv2.resize(out,(wide,h),interpolation=cv2.INTER_NEAREST)
    mm=cv2.resize(me.astype(np.uint8),(wide,h),interpolation=cv2.INTER_NEAREST)>0
    soft=cv2.resize(out,(wide,h),interpolation=cv2.INTER_AREA)
    if rule=='none':
        im=Image.fromarray((np.clip(soft,0,1)*255+.5).astype(np.uint8),'RGB')
        f=OUT+key+'-lamp.webp'; im.save(f,quality=82,method=6)
    else:
        q=np.stack([cv2.medianBlur((soft[...,c]*255).astype(np.uint8),5).astype(np.float32)/255 for c in range(3)],-1)
        q[...,:2]=np.round(q[...,:2]*6)/6; q[...,2]=np.round(q[...,2]*14)/14
        q=np.stack([cv2.medianBlur((q[...,c]*255).astype(np.uint8),5).astype(np.float32)/255 for c in range(3)],-1); q[...,2]=np.minimum(q[...,2],.46)
        sm[mm]=q[mm]
        fm=sm[...,2]>.5
        sm[fm,:2]=np.round(sm[fm,:2]*31)/31; sm[fm,2]=.5+np.maximum(1,np.round((sm[fm,2]-.5)*2*7))/14
        im=Image.fromarray((sm*255+.5).astype(np.uint8),'RGB')
        f=OUT+key+'-lamp.webp'; im.save(f,lossless=True,quality=100,method=6)
    print(key.ljust(30),im.size,os.path.getsize(f)//1024,'KB',isfacet.sum(),'facets of',k)
    return sm
if __name__=='__main__':
    for k,r in ALL.items():
        if len(sys.argv)<2 or k in sys.argv[1:]: make(k,r)
