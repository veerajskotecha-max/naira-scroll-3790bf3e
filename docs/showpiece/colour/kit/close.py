"""Where the two promises stand by the close-up: "3 YEARS" behind the jewel's upper edge, "7 DAYS" behind its lower one, as deep as every letter can still be read. Writes close.json. python3 close.py [keys]"""
import sys; sys.path[:0]=['py','.']
import json, numpy as np, cv2
from PIL import Image
# near: how wide the photo is, in widths of the screen; x, y: the spot of the photo that stands in the middle of the screen, and round which it is turned; tilt: by so many degrees
# front: only this part of the jewel stands before the letters (a polygon in shares of the photo), what is behind it is a blurred back
HOW={
 'navy':dict(near=1.36,x=.4,y=.55,tilt=-9),
 'bold-dome-huggies':dict(near=1.42,x=.5,y=.5,tilt=0),
 'petite-bow-studs':dict(near=1.3,x=.5,y=.48,tilt=0),
 'prism-pear-drop-hoops':dict(near=1.55,x=.58,y=.5,tilt=-34),
 'monochrome-enamel-hoops':dict(near=1.75,x=.52,y=.5,tilt=-20),
 'bold-nocturne-drops':dict(near=1.4,x=.5,y=.58,tilt=0),
 'heart-solitaire-huggies':dict(near=1.5,x=.5,y=.5,tilt=0),
 'emerald-deco-hoops':dict(near=1.5,x=.42,y=.45,tilt=0),
 'pearl-legacy-necklace':dict(near=1.5,x=.5,y=.6,tilt=0),
 'two-tone-heart-snake-chain':dict(near=1.3,x=.5,y=.5,tilt=-14),
 'molten-panel-bracelet':dict(near=1.4,x=.5,y=.5,tilt=0),
 'lilac-papillon-ring':dict(near=1.28,x=.5,y=.5,tilt=0),
 'emerald-carre-bracelet':dict(near=1.25,x=.5,y=.5,tilt=0),
 'kiss-knot-bangle':dict(near=1.35,x=.5,y=.5,tilt=0,most=(.17,.34)),
}
BAG=('rouge','pink','amethyst','noir','crystal','silver')
S=390; PAD=520
LET=dict(zip('ABCDEFGHIJKLMNOPQRSTUVWXYZ',[.613,.62,.616,.656,.547,.51,.637,.688,.269,.358,.581,.479,.792,.619,.729,.557,.729,.613,.612,.539,.661,.631,.932,.645,.626,.489])); FIG={3:.637,7:.511}
W1=FIG[3]+.331+sum(LET[c] for c in 'YEARS'); W2=FIG[7]+.331+sum(LET[c] for c in 'DAYS')
def place(k,h,path,ar,most=(.34,.34)):
    near,x,y,t=h['near'],h['x'],h['y'],h.get('tilt',0); im=Image.open(path).convert('RGBA'); w=round(S*near); a=np.asarray(im.resize((w,round(w*ar)),Image.LANCZOS))[...,3].astype(np.float32)/255
    if 'front' in h:
        m=np.zeros(a.shape,np.uint8); cv2.fillPoly(m,[np.round(np.array(h['front'])*[a.shape[1],a.shape[0]]).astype(np.int32)],1); a=a*m
    M=cv2.getRotationMatrix2D((x*w,y*w*ar),-t,1); M[0,2]+=S/2-x*w; M[1,2]+=PAD-y*w*ar; P=cv2.warpAffine(a,M,(S,PAD*2)); on=(P>.4).astype(np.float32); I=cv2.integral(on)
    rows=np.where(on.sum(1)>3)[0]; top,foot=int(rows[0]),int(rows[-1])
    def cover(r0,cap,win): return ((I[r0+cap,14+win:377]-I[r0,14+win:377]-I[r0+cap,14:377-win]+I[r0,14:377-win])/(win*cap)).max()
    f1,f2=(S-28)/W1,(S-28)/W2; cap1,cap2=round(f1*.698),round(f2*.698)
    # the figure says what is promised: hardly anything may stand before it
    def figure(r0,cap,wide): x1=14+round(wide); return (I[r0+cap,x1]-I[r0,x1]-I[r0+cap,14]+I[r0,14])/(cap*(x1-14))
    most=h.get('most',most); b=top
    while b+1<foot and cover(b+1-cap1,cap1,round(cap1*.8))<=most[0] and figure(b+1-cap1,cap1,f1*FIG[3])<=.07: b+=1
    u=foot
    while u-1>top and cover(u-1,cap2,round(cap2*.8))<=most[1] and figure(u-1,cap2,f2*FIG[7])<=.07: u-=1
    # the word's baseline and the other's upper edge, in widths of the screen, from the spot in the middle
    return dict(near=near,x=x,y=y,tilt=t,up=round((b-PAD)/S,4),down=round((u-PAD)/S,4),**({'front':h['front']} if 'front' in h else {}))
if __name__=='__main__':
    P={p['key']:p for p in json.load(open('app2/src/colour.json')) if 'jewel' in p}; R={}
    for k,h in HOW.items():
        r=place(k,h,'app2/public/'+P[k]['jewel']['src'],P[k]['jewel']['ar']); R[k]=r; print(k,r['up'],r['down'],'between',round((r['down']-r['up'])*S))
        if k=='navy': R.update({b:r for b in BAG})
    json.dump(R,open('close.json','w'),indent=1)
