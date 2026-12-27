"""Each piece on her with a ruler of one centimetre and what the shop states. PYTHONPATH=py python3 r25/size.py <ear|neck|hand> <from> <to> <out> [handles]"""
import json,glob,sys,cv2,numpy as np,textwrap
B={}; [B.update(json.load(open(f))) for f in glob.glob('q/near16/box-*.json')]
M=json.load(open('app3/src/more.json')); C={p['handle']:p for p in json.load(open('app3/src/calm.json')) if p.get('handle')}; C.update({p.get('key'):p for p in C.values() if p.get('key')}); T=json.load(open('app3/src/tryon.json')); A=json.load(open('all/place.json')) if 0 else None
def data(p): h=p['handle']; q=C.get(h,{}); return {**q,**p}
def her(h): p=next(p for p in M if p['handle']==h); d={**(C.get(h,{}).get('her') or {}),**(p.get('her') or {})}; d.update(T.get(h,{})); return d
def place(h): d=her(h); return next((k for k,v in(('neck','bust'),('ear','lobe'),('hand','arm')) if v in d),None)
def at(h):
    """dots of the picture to a centimetre, the middle of the piece, and half of what is shown, in cm"""
    b=B[h]; d=her(h); L=b['L']; pl=place(h); S=4
    def pt(l,fx,fy): a,bb,c,dd=l['m']; ox,oy=l['o']; px,py=fx*l['w']-ox,fy*l['h']-oy; return (l['x']+ox+a*px+c*py,l['y']+oy+bb*px+dd*py)
    if pl=='neck': l=L[0]; k=l['w']/d['bust']['w']; q=max(d['bust']['line'],key=lambda v:v[1]); x,y=pt(l,q[0]/d['bust']['w'],q[1]*k/l['h']); return k*S,(x*S,(y-.8*k)*S),3.2
    if pl=='ear': e=d['lobe']; ar=e.get('ar') or 1; l=min([v for v in L if not v['hand']][1:],key=lambda v:abs(v['h']/v['w']-ar)+(.5 if v['w']>150 else 0)); k=l['w']/e['w']; x,y=pt(l,*e['at']); return k*S,(x*S,(y+(e['low']-e['high'])/2*k)*S),2.2
    l=[v for v in L if v['hand']][0]; e=d['arm']; k=l['w']/e['w']; x,y=pt(l,*e['at']); return k*S,(x*S,y*S),(2.2 if e.get('short') else 4.4)
def say(h):
    p=next(p for p in M if p['handle']==h); q=C.get(h,{}); r=p.get('real') or q.get('real') or {}; return ' '.join(r.get('say') or []).replace('\u00a0',' ').replace('\u2013','-').replace('\u00d7','x').replace('\u2019',"'").replace('\u00f8','o') or '(nothing stated)'
if __name__=='__main__':
    pl,a,b,out=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]; L=sys.argv[5:] or [p['handle'] for p in M if place(p['handle'])==pl]; print(len(L)); W=330; R=[]
    for h in L[a:b]:
        I=cv2.imread(f'q/near16/{h}.jpg'); k,(x,y),half=at(h); r=int(half*k); I=cv2.copyMakeBorder(I,r,r,r,r,cv2.BORDER_CONSTANT,value=(255,255,255)); x,y=int(x),int(y); c=cv2.resize(I[y:y+2*r,x:x+2*r],(W,W),interpolation=cv2.INTER_AREA); q=W/(2*half)
        n=1 if half<4 else 2; cv2.rectangle(c,(8,W-14),(int(8+q*n),W-8),(255,60,0),-1); cv2.putText(c,f'{n} cm',(12,W-20),0,.45,(255,60,0),1,16); t=np.full((74,W,3),255,np.uint8); cv2.putText(t,h,(4,14),0,.46,(0,0,200),1,16)
        for i,s in enumerate(textwrap.wrap(say(h),52)[:4]): cv2.putText(t,s,(4,30+i*14),0,.37,(0,0,0),1,16)
        R.append(np.vstack([c,t]))
    while len(R)%6: R.append(np.full_like(R[0],255))
    cv2.imwrite(out,np.vstack([np.hstack(R[i:i+6]) for i in range(0,len(R),6)]),[1,88])
