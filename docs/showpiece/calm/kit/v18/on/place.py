"""Her hand on her shoulder: PYTHONPATH=py python3 on/place.py [x y turn] -> on/her.png (50 dots a cm), q/place.jpg. x,y: where the middle of the wrist lies, in cm."""
import cv2,numpy as np,sys,json; sys.path[:0]=['on','py']
K=50.; B=cv2.imread('on/wide.png').astype(np.float32); w=B.shape[1]/(896/24); H=round(B.shape[0]*K/(896/24)); W=round(w*K); B=cv2.resize(B,(W,H),interpolation=cv2.INTER_CUBIC)
A=cv2.imread('on/arm.png',-1).astype(np.float32); PX=49.8; C=(515,1192)
def arm(x,y,turn,size=1.,shape=None):
    """the arm on a sheet as large as the photo: its wrist's middle at x,y"""
    s=K/PX*size; c,d=np.cos(np.radians(turn))*s,np.sin(np.radians(turn))*s; M=np.float32([[c,-d,x*K-c*C[0]+d*C[1]],[d,c,y*K-d*C[0]-c*C[1]]]); Q=A.copy(); Q[...,:3]*=Q[...,3:]/255; Q=cv2.warpAffine(Q,M,shape or (W,H),flags=cv2.INTER_AREA if s<.95 else cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT); a=(Q[...,3:]/255).clip(0,1); return Q[...,:3],a,M
def shade(B,a,deep=.36):
    g=lambda dx,dy,s:cv2.GaussianBlur(cv2.warpAffine(a[...,0],np.float32([[1,0,dx*K],[0,1,dy*K]]),(a.shape[1],a.shape[0])),(0,0),s*K)[...,None]
    near=g(.05,.09,.10)*.34; wide=g(-.12,.38,.55)*deep; q=1-(1-near)*(1-wide); return B*(1-q*np.float32([.93,.84,.66]))
if __name__=='__main__':
    T=[]
    for x,y,t in ([tuple(map(float,sys.argv[1:4]))] if len(sys.argv)>3 else [(12,28.6,8),(12.6,28.4,12),(13.2,28.8,6),(11.4,28.2,12)]):
        q,a,_=arm(x,y,t); I=shade(B.copy(),a)*(1-a)+q; T.append(cv2.resize(I,None,fx=.55 if len(sys.argv)<4 else 1,fy=.55 if len(sys.argv)<4 else 1,interpolation=cv2.INTER_AREA))
    I=np.hstack(T).clip(0,255).astype(np.uint8); cv2.imwrite('q/place.jpg',I,[1,92])
