# python3 r25/grid7.py <out.jpg> <dir,dir…> <handle:radius_cm> … : the piece as it sits on her, with a tick every centimetre
import cv2,json,numpy as np,glob,sys
J={}
for d in sys.argv[2].split(','):
    for f in glob.glob(f'{d}/box-*.json'):
        for h,b in json.load(open(f)).items(): J[h]=(d,b)
K={p['handle']:p for p in json.load(open('app3/src/calm.json'))}; M={p['handle']:{**K.get(p['handle'],{}),**p} for p in json.load(open('app3/src/more.json'))}; T=json.load(open('app3/src/tryon.json'))
her=lambda h:{**K.get(h,{}).get('her',{}),**M[h].get('her',{}),**T.get(h,{})}
V=[]
for a in sys.argv[3:]:
    h,r=a.split(':'); r=float(r); d,b=J[h]; I=cv2.imread(f'{d}/{h}.jpg'); s4=I.shape[1]/b['r'][2]; pl=M[h]['place']; H=her(h); L=b['L']
    if pl=='hand': q=[l for l in L if l['hand']][0]; w=H['arm']['w']
    elif pl=='ear': q=[l for l in L if not l['hand']][-1]; w=H['lobe']['w']
    else: q=L[0]; w=H['bust']['w'] if 'bust' in H else 24
    s=q['w']/w*s4
    if pl=='neck': low=max(H['bust']['line'],key=lambda v:v[1]) if H.get('bust',{}).get('line') else (12,20); x=(q['x']+low[0]*q['w']/w)*s4; y=(q['y']+low[1]*q['w']/w)*s4
    elif pl=='hand': A=H['arm']; m=q['m']; x=q['x']+A['at'][0]*q['w'] if m[0]>0 else q['x']+(1-A['at'][0])*q['w']; x*=s4; y=(q['y']+A['at'][1]*q['h'])*s4
    else: x=(q['x']+q['w']/2)*s4; y=(q['y']+q['h']/2)*s4
    R=int(r*s); P=cv2.copyMakeBorder(I,R,R,R,R,cv2.BORDER_CONSTANT); y=min(max(0,y),I.shape[0]); x=min(max(0,x),I.shape[1]); P=P[int(y):int(y)+2*R,int(x):int(x)+2*R]; P=cv2.resize(P,(500,500),interpolation=cv2.INTER_CUBIC); g=500/(2*r)
    for i in range(int(2*r)+1): cv2.line(P,(int(i*g),0),(int(i*g),14),(0,255,0),2); cv2.line(P,(0,int(i*g)),(14,int(i*g)),(0,255,0),2)
    cv2.putText(P,h,(20,490),0,.55,(0,255,0),1,16); V.append(P)
while len(V)%4: V.append(np.full_like(V[0],255))
cv2.imwrite(sys.argv[1],np.vstack([np.hstack(V[i:i+4]) for i in range(0,len(V),4)]),[1,90])
