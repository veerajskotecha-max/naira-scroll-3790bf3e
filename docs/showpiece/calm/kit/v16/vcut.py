"""take the pictures of her of every piece that comes in several colours: r25/v/<handle>-t.png (try-on, with its alpha), -s.png (photo of the strip)"""
import json,cv2,numpy as np
M={p['handle']:p for p in json.load(open('app3/src/more.json'))}; C={p['handle']:p for p in json.load(open('app3/src/calm.json'))}; T=json.load(open('app3/src/tryon.json')); from sys import argv
import re; H=re.search(r'H="(.*?)"',open('r25/variants.py').read()).group(1).split()
def cut(ref):
    f,_,c=ref.partition('#'); I=cv2.imread('app3/public/'+f,-1); h,w=I.shape[:2]
    if not c: return I
    c=[float(x) for x in c.split(',')]
    if len(c)==4: x,y,a,b=c; return I[round(y*h):round((y+b)*h),round(x*w):round((x+a)*w)]
    t,a,_=c; return I[round(t*w):round((t+a)*w)]
if __name__=='__main__':
    V=[]
    for h in H:
        her={**C.get(h,{}).get('her',{}),**M[h].get('her',{}),**T.get(h,{})}; t=(her.get('arm') or her.get('lobe') or her.get('bust',{}).get('over')); a=cut(t['src']); b=cut(her['on']); cv2.imwrite(f'r25/v/{h}-t.png',a); cv2.imwrite(f'r25/v/{h}-s.png',b)
        if a.shape[2]==4: al=a[...,3:]/255; a=(a[...,:3]*al+255*(1-al)).astype(np.uint8)
        r=[]
        for I in(a,b[...,:3]): s=min(300/I.shape[0],300/I.shape[1]); I=cv2.resize(I,None,fx=s,fy=s,interpolation=cv2.INTER_AREA); K=np.full((320,304,3),255,np.uint8); K[18:18+I.shape[0],:I.shape[1]]=I; r.append(K)
        cv2.putText(r[0],f'{h} {a.shape[1]}x{a.shape[0]} {b.shape[1]}',(2,13),0,.38,(0,0,200),1,16); V.append(np.hstack(r))
    while len(V)%4: V.append(np.full_like(V[0],255))
    cv2.imwrite('q/vcut.jpg',np.vstack([np.hstack(V[i:i+4]) for i in range(0,len(V),4)]),[1,88])
