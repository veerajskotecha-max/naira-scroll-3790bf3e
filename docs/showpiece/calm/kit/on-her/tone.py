"""Skin of her hands and of her busts in the try-on, measured. python3 r21/tone.py"""
import cv2,numpy as np,json,glob,os
def skin(B,A=None):
    L=cv2.cvtColor(B.astype(np.float32)/255,cv2.COLOR_BGR2LAB); l,a,b=L[...,0],L[...,1],L[...,2]; h=np.degrees(np.arctan2(b,a)); c=np.hypot(a,b)
    m=(l>38)&(l<82)&(h>38)&(h<72)&(c>17)&(c<48)
    if A is not None: m&=A>250
    m=cv2.erode(m.astype(np.uint8),np.ones((9,9),np.uint8))>0; return L[m]
if __name__=='__main__':
    B=json.load(open('n1/busts.json')); R=json.load(open('../all/roles.json')); MV=json.load(open('n1/moved.json')); r={}
    for f in sorted(glob.glob('w1/o/*.png')):
        I=cv2.imread(f,-1); s=skin(I[...,:3],I[...,3]); r['H '+os.path.basename(f)[:-4]]=np.r_[np.median(s,0),len(s)/1000]
    for h in B:
        if h in MV: continue
        i=R[h]['h']; f=f'../all/hs/{h}-{i}.png'; I=cv2.imread(f if os.path.exists(f) else f'../stones/all/{h}__{i}.jpg'); I=cv2.resize(I,(860,round(860*I.shape[0]/I.shape[1]))); s=skin(I[round(I.shape[0]*.4):]); r['N '+h]=np.r_[np.median(s,0),len(s)/1000]
    I=cv2.imread('n1/bare3.png'); s=skin(I[round(I.shape[0]*.4):]); r['N bare3']=np.r_[np.median(s,0),len(s)/1000]
    for t in 'HN':
        v=np.array([x for k,x in r.items() if k[0]==t]); print(t,len(v),'median',np.median(v,0).round(1),'spread',np.percentile(v,[5,25,75,95],0)[:,:3].round(1).tolist())
    k='emerald-carre-bracelet bold-nocturne-chain navy-baguette-bracelet pearl-legacy-necklace bare3'.split(); print({x:v.round(1).tolist() for x,v in r.items() if x[2:] in k})
    json.dump({k:v.tolist() for k,v in r.items()},open('r21/tone.json','w'))
