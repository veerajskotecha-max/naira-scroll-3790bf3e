"""PYTHONPATH=py:q python3 q/six.py <out> <folder of first screens at 2x> <handles…> : first screen above, its own picture below"""
import cv2,sys,json,numpy as np
def merged():
    C={p['handle']:p for p in json.load(open('app3/src/calm.json')) if p.get('handle')}; R={}
    for p in json.load(open('app3/src/more.json')):
        w=C.get(p['handle'])
        if not w: R[p['handle']]=p
        elif w.get('jewel'): R[p['handle']]={**w,**p}
        else: R[p['handle']]={**p,**{k:v for k,v in w.items() if k!='whole' or v}}
    return R
def pic(src):
    f,_,p=src.partition('#'); I=cv2.imread('app3/public/'+f,-1)
    if I.ndim==3 and I.shape[2]==4: a=I[...,3:]/255.; I=(I[...,:3]*a+255*(1-a)).round().astype(np.uint8)
    if p: n=[float(v) for v in p.split(',')]; w=I.shape[1]; I=I[round(n[0]*w):round((n[0]+n[1])*w)]
    return I
if __name__=='__main__':
    M=merged(); out,d,*H=sys.argv[1:]; A=[];B=[]
    for h in H:
        I=cv2.imread(f'{d}/{h}.jpg')[150:900]; I=cv2.resize(I,None,fx=.52,fy=.52,interpolation=cv2.INTER_AREA); A.append(np.pad(I,((0,4),(0,4),(0,0)),constant_values=120)); j=M[h]['jewel']; print(h,json.dumps(j)); P=pic(j['src']); w=I.shape[1]; P=cv2.resize(P,(w,round(P.shape[0]*w/P.shape[1])),interpolation=cv2.INTER_AREA); B.append(np.pad(P,((0,max(0,540-P.shape[0])),(0,4),(0,0)),constant_values=190)[:540])
    cv2.imwrite(out,np.vstack([np.hstack(A),np.hstack(B)]),[1,92])
