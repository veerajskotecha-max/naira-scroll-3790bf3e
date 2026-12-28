import sys,json; sys.path[:0]=['on','py']
import cv2,numpy as np
from ringdata import D,WID
FIT=json.load(open('on/ringfit.json')); HW=2.1; S=512
def src(h):
    """photo, matrix from cm on the finger (x right, y to the tip, 0,0 = the seat) to the photo's dots"""
    d=D[h]
    if d.get('own'):
        I=cv2.imread(f'w1/o/{h}.png',-1).astype(np.float32); j=json.load(open(f'w1/o/{h}.json')); a=I[...,3:]/255; K=I.shape[1]/j['w']; c=np.array([j['at'][0]*I.shape[1],j['at'][1]*I.shape[0]]); th=np.radians(145); k=K; m=0.; y0=0.; I=I[...,:3]*a+np.float32([238,240,243])*(1-a)
    else:
        i,cx,cy,an=FIT[h][:4]; I=cv2.imread(f'on/full/{h}~{i}.jpg').astype(np.float32); U=I.shape[1]/1000; c=np.array([cx,cy])*U; th=np.radians(an); k=(d['r']-d['l'])*U/WID; m=(d['l']+d['r'])/2*U; y0=d['y']*U
    u=np.array([np.cos(th),-np.sin(th)]); n=np.array([-u[1],u[0]]); o=c+n*m+u*y0; s=-1 if d.get('mirror') else 1
    return I,np.float64([[n[0]*k*s,u[0]*k,o[0]],[n[1]*k*s,u[1]*k,o[1]]]),(k if not d.get('own') else 1.,m/(1 if d.get('own') else I.shape[1]/1000),d.get('y',0),s)
HWof=lambda h:D[h].get('hw',HW)
def view(h,hw=None,S=S):
    hw=hw or HWof(h); I,M,_=src(h); V=np.float64([[2*hw/S,0,-hw+hw/S],[0,-2*hw/S,hw-hw/S],[0,0,1]]); A=(np.vstack([M,[0,0,1]])@V)[:2]; f=np.sqrt(abs(np.linalg.det(A[:,:2])))
    J=cv2.GaussianBlur(I,(0,0),.45*f) if f>1.2 else I
    return cv2.warpAffine(J,A,(S,S),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE).clip(0,255)
def points(h,key='p'):
    d=D[h]; O=[]
    for part in d.get(key,'').split('|'):
        if not part: continue
        P=[]
        for q in part.split(';'):
            x,y=[float(k) for k in q.lstrip('!').split(',')]
            if not d.get('own'): f=WID/(d['r']-d['l']); x,y=(x-(d['l']+d['r'])/2)*f*(-1 if d.get('mirror') else 1),(y-d['y'])*f
            P.append((x,y,0 if q.startswith('!') else 1))
        O.append(P)
    return O
