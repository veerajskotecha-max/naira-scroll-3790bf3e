"""Her light, warm: where light falls on her it is warm (half a cream, half her own skin), in the shade there is only the light itself,
   so that laid over a page's colour (hard-light) the shade takes the page's colour and she stays alive."""
import numpy as np
Y=np.array([.2126,.7152,.0722],np.float32); _c=np.array([0xEB,0xD3,0xC2],np.float32)/255; CREAM=_c/float(_c@Y)
SATIN=.52   # how much darker than its colour's light the slip stands in a picture of one colour
def smooth(x,a,b): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def dress(I):
    """where her satin slip is: far more colour in it than in any skin. Without its colour it would be as light as she is, and she would seem to wear nothing."""
    import cv2; from scipy import ndimage as nd
    L=cv2.cvtColor(cv2.GaussianBlur(I.astype(np.float32),(0,0),1.6),cv2.COLOR_RGB2LAB); c=np.hypot(L[...,1],L[...,2]); r=c/np.maximum(L[...,0],12)
    m=np.maximum(smooth(c,42,48)*smooth(r,.64,.78),smooth(r,.86,1.0)*smooth(c,33,41)).astype(np.float32)      # her skin never has more than 41 of it, nor so much of it for its light
    m=cv2.morphologyEx(cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5))),cv2.MORPH_CLOSE,np.ones((13,13))); n,_=nd.label(m>.5); size=np.bincount(n.ravel()); real=np.bincount(n.ravel(),weights=((c>47)&(L[...,0]>40)).ravel()); on=np.isin(n,[i for i in range(1,len(size)) if size[i]>n.size*.0009 and real[i]>size[i]*.12])
    return cv2.GaussianBlur(m*nd.binary_dilation(on,iterations=5),(0,0),1.6)[...,None]
def warm(I,q=.55,cap=.14,cream=.5):
    l=(I@Y)[...,None]; l=l*(1-SATIN*dress(I)); g=np.clip((l-.5)*1.05+.5,0,1); lit=smooth(g,.28,.78); c=I-l; c=c*np.minimum(1,cap/(np.sqrt((c**2).sum(-1,keepdims=True))+1e-5))
    return np.clip(g*(1-lit)+g*(CREAM*cream+1-cream)*lit+c*q*lit,0,1).astype(np.float32)
def plain(I,top=.84):
    """her light alone, in one grey: nothing of her skin's colour is left in it, so she is the page's colour from her shade to her light. The brightest of it stays short of white, or it would lose that colour."""
    l=(I@Y)[...,None]; l=l*(1-SATIN*dress(I)); g=np.clip((l-.5)*1.12+.5,0,1); a=.56; g=np.where(g>a,a+(top-a)*(1-np.exp(-(g-a)/(top-a))),g); return g.astype(np.float32)
def shine(b):
    """the light of a page's colour: nearly white, a quarter of the colour in it"""
    return 1-.25*(1-b/b.max())
