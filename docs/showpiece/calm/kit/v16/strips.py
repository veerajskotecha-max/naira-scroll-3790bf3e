"""The bands laid out flat, with the joints between the stones as found. PYTHONPATH=py:w1:set:. python3 r25/strips.py <out> <handles…>"""
import sys,os,json; sys.path[:0]=['w1','py','.','set']
import cv2,numpy as np
from band import Band
from look import R
from scipy.signal import find_peaks
GR=json.load(open('w1/g/at.json')); SAME={'confetti-carre-bracelet-silver':'confetti-carre-bracelet','sapphire-carre-bracelet':'emerald-carre-bracelet'}
def photo(h): return cv2.imread(f'w1/g/on/{h}.png') if h in GR else cv2.imread(f"../stones/all/{h}__{R[h]['h']}.jpg")
def mask(h):
    for k in (h,SAME.get(h)):
        if k and os.path.exists(f'r25/m/{k}.png'): return cv2.imread(f'r25/m/{k}.png',0)
        if k and os.path.exists(f'w1/m/{k}.png'): return cv2.imread(f'w1/m/{k}.png',0)
def band(h,Z=2):
    I=photo(h); H,W=I.shape[:2]; m=mask(h); I=cv2.resize(I,(W*Z,H*Z),interpolation=cv2.INTER_CUBIC); m=cv2.resize(m,(W*Z,H*Z),interpolation=cv2.INTER_CUBIC); n,l,st,_=cv2.connectedComponentsWithStats((m>127).astype(np.uint8)); m=np.where(l==1+np.argmax(st[1:,4]),m,0).astype(np.uint8) if n>1 else m
    return I,m,Band(m.astype(np.float32)/255)
def wide(h):
    """dots of the photo (once) to a centimetre of a wrist 6.2 cm wide, as pack.py takes it"""
    j=json.load(open(f'w1/o/{h}.json')); o=cv2.imread(f'w1/o/{h}.png',-1).shape[1]; return o,j['w']
if __name__=='__main__':
    out,*L=sys.argv[1:]; V=[]
    for h in L:
        if mask(h) is None: print('no mask',h); continue
        I,m,b=band(h); k=1400/(b.to-b.from_+20); s,U=b.strip(I,k=k,over=1.9,room=10); mm,_=b.strip(m,k=k,over=1.9,room=10); g=cv2.cvtColor(s,cv2.COLOR_BGR2GRAY).astype(np.float32); s=s[:,:1400]; c=s.shape[0]//2
        e=np.where(mm[:,:1400]>127,255,0).astype(np.uint8); e=cv2.dilate(e,np.ones((3,3)))-e; s[e>0]=(255,0,255); t=np.full((26,1400,3),255,np.uint8); cv2.putText(t,f'{h}  half {b.half:.1f}  from {b.from_:.0f} to {b.to:.0f}',(4,18),0,.55,(0,0,200),1,16)
        for u in range(int(b.from_//20)*20,int(b.to)+1,20): x=int((u-U[0])*k); cv2.line(t,(x,20),(x,26),(0,0,0),1); cv2.putText(t,str(u),(x+2,25),0,.33,(0,0,0),1,16) if x>560 else None
        V+= [t,s]
    cv2.imwrite(out,np.vstack(V),[1,90])
