"""Gold that was photographed on pale plaster mirrors pale plaster. On a page as dark as the dome's it must mirror a dark room, or it looks like wax: python3 polish.py (try-out picture), or polish.polish(rgb) from jewel.py.
   Which way each spot faces is in its light map (lamp/round.py). What faces the light keeps it; what faces away gives back the dark, deeper in colour, as gold does; the last hair before the edge catches the room once more."""
import sys; sys.path.insert(0,'py')
import numpy as np, cv2
from PIL import Image
lin=lambda c:np.where(c<=.04045,c/12.92,((np.maximum(c,0)+.055)/1.055)**2.4)
srgb=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.maximum(c,1e-7)**(1/2.4)-.055)
step=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
# the outside of the hoop below the line where the window's picture in it ends
FRONT=[(.19,.50),(.235,.505),(.262,.524),(.30,.548),(.335,.545),(.352,.50),(.392,.50),(.40,.56),(.425,.63),(.46,.685),(.505,.722),(.56,.73),(.60,.712),(.635,.735),(.70,.74),(.66,.82),(.58,.90),(.44,.92),(.34,.88),(.24,.76),(.185,.62)]
DEEP=0.                                                                               # tried, looks drawn: left out
def polish(rgb,much=1.):
    h,w=rgb.shape[:2]; m=cv2.resize(np.asarray(Image.open('lamp/out/bold-dome-huggies-lamp.webp').convert('RGB')).astype(np.float32)/255,(w,h),interpolation=cv2.INTER_CUBIC); m=cv2.GaussianBlur(m,(0,0),w*.0075)
    Y,X=np.mgrid[0:h,0:w].astype(np.float32); X/=w; Y/=h; nx,ny=m[...,0]*2-1,m[...,1]*2-1; r=np.hypot(nx,ny)
    k=np.zeros((h,w),np.uint8); cv2.fillPoly(k,[np.array([(x*w,y*h) for x,y in FRONT],np.int32)],1); k=cv2.GaussianBlur(k.astype(np.float32),(0,0),w*.004)
    # by degrees where there is no edge in the photo: up the inner side, and round to the back
    k=k*(1-step(X,.315,.345)*(1-step(Y,.49,.70)))*(1-(1-step(X,.225,.255))*(1-step(Y,.505,.62)))*(1-step(X,.50,.64))
    face=nx*-.72+ny*-.45                                                              # the light stands on the left, a little higher
    f=.24+.62*step(face,-.75,.40)+.42*np.exp(-((face-.36)/.17)**2)                     # the dark of the room, its light, and the lamp itself as a band along the curve
    edge=step(r,.80,.97)*step(face,.1,.7); f=f*(1-.34*edge*step(Y,.52,.68))                            # and its left edge turns away into the dark again
    # polished gold draws hard lines: a dark wall, seen as a band that follows the curve, sharp towards the lamp and soft away from it
    wall=step(-face,.02,.09)*(1-step(-face,.12,.62)); f=f*(1-.46*wall*DEEP)
    f=1+(f-1)*k*much; c=lin(np.clip(rgb/255,0,1)); d=np.clip(1-f,0,1)[...,None]; up=np.clip(f-1,0,1)[...,None]
    c=c*f[...,None]*(np.array([1.12,.84,.36],np.float32)**d)*(1+k[...,None]*much*np.array([.03,-.04,-.24],np.float32))+up*np.array([.10,.10,.07],np.float32)
    return np.clip(srgb(c),0,1)*255
if __name__=='__main__':
    im=np.asarray(Image.open('dist/p/bold-dome-huggies-jewel.webp').convert('RGBA')).astype(np.float32); a=im[...,3:]/255; bg=np.array([26,22,20],np.float32); o=[]      # as the shop's photo has it
    for q in (0,.6,1.): o.append((polish(im[...,:3],q) if q else im[...,:3])*a+bg*(1-a))
    Image.fromarray(np.hstack([x[int(.03*1288):int(.95*1288),int(.15*1288):int(.85*1288)] for x in o]).astype(np.uint8)).save('r7/ck/polish.jpg',quality=90)
