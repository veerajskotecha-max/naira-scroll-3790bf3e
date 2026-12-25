"""One repeat of the free chain (one link seen flat, one seen from its side), lifted from the shop's own photo and laid level."""
import sys; sys.path.insert(0,'py')
import numpy as np, cv2
from scipy.interpolate import CubicSpline
from PIL import Image, ImageDraw, ImageFont
rgb=cv2.imread('chain/hf_20261021_081238_f2a14070-.img')[...,::-1]
# the middle of the chain, in a frame turned by 34.8 degrees about (1100,1332.5)
P=np.array([(30,38),(48,37.2),(90,35.6),(114,34.5),(130,33),(170,27.6),(205,23.4),(225,20),(249,14.6),(275,8.6),(300,2.6)],float)
t=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))]; sx,sy=CubicSpline(t,P[:,0]),CubicSpline(t,P[:,1])
def strip(s0,s1,half,k):
    s=np.arange(s0,s1,1/k); n=np.arange(-half,half,1/k); x,y=sx(s),sy(s); dx,dy=sx(s,1),sy(s,1); L=np.hypot(dx,dy); dx,dy=dx/L,dy/L
    X=x[None]-dy[None]*n[:,None]; Y=y[None]+dx[None]*n[:,None]
    a=np.deg2rad(-34.8); u,v=X-125,Y-32; px=1100+u*np.cos(a)-v*np.sin(a); py=1332.5+u*np.sin(a)+v*np.cos(a)
    return cv2.remap(rgb,px.astype(np.float32),py.astype(np.float32),cv2.INTER_LANCZOS4)
if __name__=='__main__':
    k=7; im=Image.fromarray(strip(0,262,30,k)); d=ImageDraw.Draw(im); F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13)
    for x in range(0,262,10): d.line((x*k,0,x*k,im.height),fill=(0,90,255) if x%50==0 else (120,170,255)); d.text((x*k+2,2),str(x),fill=(0,0,0),font=F)
    for y in range(0,60,10): d.line((0,y*k,im.width,y*k),fill=(120,170,255)); d.text((2,y*k+2),str(y-30),fill=(0,0,0),font=F)
    im.save('out/link2.png'); print(im.size)
    # the link that repeats: from the middle of one side link to the middle of the next
    K=6; T=172.; S0=52.; H=25
    a=strip(S0,S0+T,H,K).astype(np.float32); b=strip(S0+T,S0+T+9,H,K).astype(np.float32)      # the joint is melted over 9 px
    n=min(b.shape[1],9*K); f=np.linspace(0,1,n)[None,:,None]; a=a[:,:round(T*K)]; a[:,:n]=b[:,:n]*(1-f)+a[:,:n]*f
    OUT=[(52,-11.2),(83,-10.6),(83.5,-8),(87,-13.3),(93,-18),(100,-21.3),(110,-22.8),(130,-23.2),(150,-22.8),(165,-21.4),(176,-19.8),(184,-15.2),(190,-9.8),(191.5,-11.6),(208,-11.4),(224.2,-11.2),(224.2,12.3),(208,12.8),(190,13),(186,14.4),(180,18.8),(172,21.9),(160,23.6),(140,24),(106,23.4),(98,21.3),(92,17.3),(87,12.5),(70,12.1),(52,12)]
    HOLE=[(95,-5),(98,-8.5),(104,-10.3),(112,-11),(150,-11.2),(166,-10.8),(173,-9.3),(176,-7),(173.5,-5.3),(173.5,-2),(175,0),(172,3),(173.5,6.3),(177,9),(178,10.3),(170,11.4),(158,12),(112,12.2),(104,11),(99,9.3),(102,6),(103,2.5),(102,-1),(99,-3)]
    q=lambda p:np.array([((x-S0)*K*8,(y+H)*K*8) for x,y in p]).round().astype(np.int32)
    m=np.zeros(a.shape[:2],np.uint8); cv2.fillPoly(m,[q(OUT)],255,cv2.LINE_AA,shift=3); g=np.zeros_like(m); cv2.fillPoly(g,[q(HOLE)],255,cv2.LINE_AA,shift=3); m=m.astype(np.float32)*(1-g/255.)
    m3=np.concatenate([m,m,m],1); m3=cv2.GaussianBlur(cv2.erode(m3,np.ones((3,3))),(0,0),K*.35); m=m3[:,m.shape[1]:2*m.shape[1]]
    o=Image.fromarray(np.dstack([a,m]).clip(0,255).astype(np.uint8),'RGBA').resize((344,100),Image.LANCZOS); o.save('app/public/p/chain-link.webp','WEBP',quality=90,alpha_quality=92,method=6)
    w=Image.new('RGB',(344*4,360),(255,255,255)); [w.paste(o,(i*344,20),o) for i in range(4)]; d=ImageDraw.Draw(w); d.rectangle((0,180,344*4,360),fill=(28,42,78)); [w.paste(o,(i*344,220),o) for i in range(4)]; w.save('out/chain-row.png')
