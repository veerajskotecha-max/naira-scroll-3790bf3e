"""Her wrist in the seven baguette photographs stands off her chest: the soft shade her arm would lay there, and the bracelet's two ends turn away from the light. Reads the untouched copies in q/arm/keep."""
import cv2,numpy as np,os,shutil,sys
P='app3/public/p/'; K='q/arm/keep/'; C=['navy','rouge','pink','amethyst','noir','crystal','silver']
m=cv2.imread('q/arm/mask.png',0); m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((41,41),np.uint8)); m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((9,9),np.uint8))
n,lab,st,_=cv2.connectedComponentsWithStats(m); m=(lab==1+np.argmax(st[1:,4])).astype(np.float32); m=cv2.GaussianBlur(m,(0,0),2)
def shade(I,m,s,ends):
    h,w=I.shape[:2]; Y,X=np.mgrid[:h,:w].astype(np.float32)
    g=lambda k,dx=0,dy=0: cv2.warpAffine(cv2.GaussianBlur(m,(0,0),k*s),np.float32([[1,0,dx*s],[0,1,dy*s]]),(w,h),borderMode=cv2.BORDER_REPLICATE)
    a=(.66*g(5,-1,2)+.5*g(17,-5,7)+.3*g(46,-12,18))*(1-m)
    up=np.clip((Y-ends[2][1])/(260*s),0,1)           # none at her fingers, all of it at the wrist
    # her other shoulder and the white behind her stay as they are
    a*=up*np.clip((ends[3]-X)/(60*s),0,1)
    inn=(1-cv2.GaussianBlur(m,(0,0),12*s))*m*.55*up     # and her arm is round
    a=np.clip(a,0,.7)
    k=1-(a+inn)[...,None]*np.float32([.80,.66,.50])
    O=I.astype(np.float32)*k
    for (x,y),r in(ends[0],ends[1]):                   # the ends of the bracelet
        d=np.hypot(X-x,Y-y); e=np.clip(1-d/(r*s),0,1); O*=1-(e*e*(3-2*e)*.42*np.clip(cv2.GaussianBlur(m,(0,0),3*s)*1.6,0,1))[...,None]
    return O.clip(0,255).round().astype(np.uint8)
def go(c,write=False):
    out=[]
    for kind in('on','near'):
        f=f'{c}-{kind}.webp'
        if not os.path.exists(K+f): shutil.copy(P+f,K+f)
        I=cv2.imread(K+f)
        if kind=='on': O=shade(I,m,1,[((352,980),52),((570,1170),52),(0,560),1000])
        else:
            M=cv2.resize(m[735:1410,222:762],(1080,1350),interpolation=cv2.INTER_CUBIC).clip(0,1); q=lambda x,y:((x-222)*2,(y-735)*2)
            O=shade(I,M,2,[(q(352,980),52),(q(570,1170),52),(0,(560-735)*2),1600])
        out.append(O)
        if write: cv2.imwrite(P+f,O,[cv2.IMWRITE_WEBP_QUALITY,88 if kind=='on' else 84])
    return out
if __name__=='__main__':
    if sys.argv[1:]==['write']: [go(c,True) for c in C]; print('written')
    else:
        r=[]
        for c in sys.argv[1:]:
            a,b=go(c); A=cv2.imread(K+c+'-on.webp'); B=cv2.imread(K+c+'-near.webp')
            r.append(np.hstack([cv2.resize(x,(580,round(x.shape[0]*580/x.shape[1])))[-700:] for x in(A,a,B,b)]))
        cv2.imwrite('q/br.jpg',np.vstack(r),[1,92])
