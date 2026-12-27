"""Navy on her wrist in the navy of the still: the stones only. PYTHONPATH=py python3 r22/navy.py [write]"""
import sys,os,cv2,numpy as np; from PIL import Image
P='app3/public/p/'; K='q/navy-before/'; os.makedirs(K,exist_ok=True); s=lambda v,a,b:np.clip((v-a)/(b-a),0,1)
def rd(f): return np.asarray(Image.open(f).convert('RGBA')).copy()
def lab(I): return cv2.cvtColor(I[...,:3].astype(np.float32)/255,cv2.COLOR_RGB2LAB)
def blue(L):
    l,a,b=cv2.split(L); h=np.degrees(np.arctan2(b,a))%360; c=np.hypot(a,b); return s(c,4,12)*s(h,235,255)*(1-s(h,315,330))
S=rd(P+'navy-piece.webp'); L=lab(S); m=(blue(L)>.7)&(S[...,3]>250); g=np.percentile(L[m],[15,50,85],0); print('still',g.round(1).tolist()); out=[]
for f in('navy-on','navy-near'):
    if not os.path.exists(K+f+'.webp'): open(K+f+'.webp','wb').write(open(P+f+'.webp','rb').read())
    I=rd(K+f+'.webp'); X=lab(I); m=cv2.GaussianBlur(blue(X),(0,0),.8); t=m>.7; w=np.percentile(X[t],[15,50,85],0); print(f,I.shape,'worn',w.round(1).tolist(),t.sum())
    # seven tenths of the way in lightness, all of it in colour; the lights stay lights
    l=np.interp(X[...,0],[0,w[0,0],w[1,0],w[2,0],100],[0,*(w[:,0]+.7*(np.maximum(g[:,0],w[:,0])-w[:,0])),100]).astype(np.float32); c=np.hypot(X[...,1],X[...,2])+1e-3; k=np.clip(np.hypot(*g[1,1:])/np.hypot(*w[1,1:]),1,1.8); Y=np.dstack([l,X[...,1]*k,X[...,2]*k]); Y=X+(Y-X)*m[...,None]
    O=I.copy(); O[...,:3]=(cv2.cvtColor(Y.astype(np.float32),cv2.COLOR_LAB2RGB).clip(0,1)*255).round(); y,x=np.where(t); y0,y1,x0,x1=max(0,y.min()-50),y.max()+50,max(0,x.min()-50),x.max()+50; q=lambda Z:cv2.resize(Z[y0:y1,x0:x1,:3],(900,620)); out.append(np.hstack([q(I),q(O)]))
    if 'write' in sys.argv: Image.fromarray(O if I[...,3].min()<255 else O[...,:3]).save(P+f+'.webp','WEBP',quality=88,method=6)
T=cv2.resize(S[...,:3]*(S[...,3:]>0)+255*(S[...,3:]==0).astype(np.uint8),(620,620)); cv2.imwrite('q/br.jpg',cv2.cvtColor(np.vstack(out+[np.hstack([T,np.full((620,1180,3),255,np.uint8)])]).astype(np.uint8),cv2.COLOR_RGB2BGR),[1,92])
