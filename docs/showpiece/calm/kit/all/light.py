"""One light on her: some of the photos have a purple cast in the skin and the hair.  even(photo, place) -> the photo without it.
 Only the cast goes (and what is much darker comes up a little); white stays white, the stones keep their colour, how she looks does not change."""
import cv2,numpy as np
SKIN={'ear':(57.,18.3,27.6),'neck':(61.,18.2,28.2),'wrist':(61.,17.8,28.2),'hand':(54.,18.4,27.8)}; HAIR=(4.6,2.8)
def even(I,i):
    s=SKIN['ear' if i<68 else 'neck' if i<110 else 'wrist' if i<184 else 'hand']; F=I.astype(np.float32)/255; L=cv2.cvtColor(F,cv2.COLOR_BGR2LAB); l,a,b=L[...,0],L[...,1],L[...,2]
    m=(l>32)&(l<78)&(a>6)&(b>8)&(a<34)&(b<48); d=l<22
    if m.sum()<4000: return I
    S=[float(np.median(q[m])) for q in(l,a,b)]
    if S[1]<16.8: return I        # another person, or daylight: left as it is
    c=max(0,min(1,(9.4-(S[2]-S[1]))/2.2)); da=min(0,s[1]-S[1])*c; db=max(0,s[2]-S[2])*c; ha=hb=0
    if d.sum()>4000: ha=min(0,HAIR[0]-float(np.median(a[d])))*.9; hb=max(0,min(6,HAIR[1]-float(np.median(b[d]))))*.9
    dl=max(0,s[0]-S[0])*.6; g=np.log((S[0]+dl)/100)/np.log(S[0]/100) if dl>1.2 else 1
    if abs(da)+abs(db)+abs(ha)+abs(hb)<1.2 and g==1: return I
    t=np.clip((l-20)/18,0,1); C=np.hypot(a,b); hue=np.degrees(np.arctan2(b,a))
    k=np.clip((96-l)/14,0,1)*np.maximum(np.clip((C-5)/7,0,1),1-t)                      # not the white
    k*=np.maximum(np.clip(1-np.maximum(np.maximum(25-hue,hue-72),0)/12,0,1),(1-t))      # not the stones, not the gold
    k=cv2.GaussianBlur(k,(0,0),3); L[...,1]=a+k*(da*t+ha*(1-t)); L[...,2]=b+k*(db*t+hb*(1-t)); L[...,0]=100*(np.clip(l,0,100)/100)**g
    return np.clip(cv2.cvtColor(L,cv2.COLOR_LAB2BGR)*255,0,255).round().astype(np.uint8)
