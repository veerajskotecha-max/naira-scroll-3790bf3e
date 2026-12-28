"""the whole pictures of the pieces that have no picture on the ruler, by kind"""
import cv2,json,sys,numpy as np
M=json.load(open('app3/src/more.json')); C={p['handle']:p for p in json.load(open('app3/src/calm.json')) if p.get('handle')}
def merged(p):
    w=C.get(p['handle'])
    if not w: return p
    if w.get('jewel'): return {**w,**p}
    return {**p,'whole':w['whole'],'with':p.get('with') or w.get('with'),'place':w['place']}
def kind(p):
    a=p.get('place') or C[p['handle']]['place']
    return a if a!='hand' else ('ring' if '-ring' in p['handle'] or p['handle'].endswith('-band') else 'wrist')
def pic(src):
    f='app3/public/'+src.split('#')[0].replace('./',''); I=cv2.imread(f,-1)
    if '#' in src:
        n=[float(v) for v in src.split('#')[1].split(',')]; h,w=I.shape[:2]
        if len(n)==4: x,y,a,b=n; I=I[round(y*h):round((y+b)*h),round(x*w):round((x+a)*w)]
        else: t,tall,high=n; I=I[round(t*w):round((t+tall)*w)]
    if I.shape[2]==4: a=I[...,3:]/255.; I=(I[...,:3]*a+255*(1-a)).astype(np.uint8)
    return I
if __name__=='__main__':
    want=sys.argv[1]; T=[]
    for p in M:
        q=merged(p); r=q.get('real') or {}
        if kind(p)!=want or r.get('cm'): continue
        I=pic(q['whole']['src']); h,w=I.shape[:2]; s=min(300/w,300/h); t=np.full((345,300,3),255,np.uint8); J=cv2.resize(I,None,fx=s,fy=s,interpolation=cv2.INTER_AREA); t[45:45+J.shape[0],:J.shape[1]]=J
        b=q['whole'].get('box')
        if b: 
            try: x,y,a,c=b; cv2.rectangle(t,(int(x*w*s),45+int(y*h*s)),(int((x+a)*w*s),45+int((y+c)*h*s)),(0,0,255),1)
            except Exception: pass
        cv2.putText(t,q['handle'][:40],(2,12),0,.38,(0,0,200),1,16); say=' '.join(r.get('say') or []).replace('\xa0',' ').replace('×','x'); [cv2.putText(t,say[i:i+48],(2,26+k*13),0,.33,(0,0,0),1,16) for k,i in enumerate(range(0,min(len(say),96),48))]; T.append(t)
    c=8
    while len(T)%c: T.append(np.full_like(T[0],255))
    cv2.imwrite(sys.argv[2],np.vstack([np.hstack(T[i:i+c]) for i in range(0,len(T),c)]),[1,90]); print(len(T))
