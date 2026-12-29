"""Repairs written once, in the pixels of the shop's own first photo (1000 wide), and carried into every picture of the shop that was cut from it.

A list of repairs is a Python file with   R = [ dict(of='amethyst-carre-bracelet__2.jpg blush-carre-bracelet__2.jpg', do='cloth', P=[(x,y),...], soft=1.2, note='...'), ... ]
  of     one or more first photos (space between), names as in stones/all
  P      outline in the pixels of that first photo (or a list of outlines)
  soft   how soft its edge is, in those pixels (default 1.2)
  do     'cloth'   what lies inside becomes the white cloth, with the folds and shade of the first photo
         'orange'  the same, but inside a ROUGH outline it finds the orange cloth and its edge by itself (the outline must hold some skin too and
            no gold); at=.5 moves the border (smaller = more counts as cloth), least=40 drops smaller specks
         'skin'    the first photo comes back (skin, hair), in the tone the skin round it has now
         'grey'    keeps light and shade, loses the colour (dark red or brown rests in deep shade of the cloth)
         'fill'    painted over from its surroundings (small things: a speck, a stub on plain skin or on the wall)
         'copy'    by=(dx,dy): the present picture shifted by so much (skin or cloth from beside it)
         'white'   the white wall
         'own'     fn=function(I,A,m,T) -> X  for anything else; T maps points of the first photo into this picture
  rim    optional, for 'cloth': width in pixels of a thin orange edge left round the outline; it takes the colour of the skin or wall just outside
  only   optional: part of the file name; the repair is done only in files whose name holds it
python3 engine.py <repairs.py> <out folder> [part of a file name ...]   writes <out>/<file>.png (whole picture, repaired) for every picture concerned
python3 engine.py <repairs.py> look <name> <x0> <y0> <x1> <y1> [scale] [part of file name ...]   before | after | first photo, the box in pixels of the first photo -> look/<name>.jpg
GRID=20 python3 engine.py ... look ...   the same with numbered lines every 20 pixels, to read off outlines"""
import importlib.util
from tool import *
BY={}
for f,a in AL.items():
    if a and a[-1]>=25 and (a[1]**2+a[2]**2)**.5>.12: BY.setdefault(a[0],[]).append(f)
def load(p): s=importlib.util.spec_from_file_location('r',p); m=importlib.util.module_from_spec(s); s.loader.exec_module(m); return m.R
def T(f):
    g,a,b,tx,ty,n=AL[f]; return lambda P:[(a*x-b*y+tx,b*x+a*y+ty) for x,y in P]
def mend(f,R,I=None):
    I=pic(f) if I is None else I; A=orig(f); t=T(f); s=(AL[f][1]**2+AL[f][2]**2)**.5; done=0; h,w=I.shape[:2]
    for r in R:
        if AL[f][0] not in r['of'].split() or ('only' in r and r['only'] not in f): continue
        P=r['P'] if isinstance(r['P'][0][0],(list,tuple)) else [r['P']]; Q=[t(p) for p in P]
        if all(max(x for x,y in q)<-4 or min(x for x,y in q)>w+4 or max(y for x,y in q)<-4 or min(y for x,y in q)>h+4 for q in Q): continue
        m=area(I,Q,r.get('soft',1.2)*s); d=r['do']
        if m.max()<.02: continue
        if d=='cloth': X=ivory(I,A)
        elif d=='orange':          # inside a rough outline: two groups, skin and orange cloth, told apart by how little blue there is; the edge comes from the photo itself
            X=ivory(I,A); q=cv2.GaussianBlur(np.log((A[...,2]+3)/(A[...,0]+3)),(0,0),.9*s); v=q[m>.5]; lo,hi=np.percentile(v,8),np.percentile(v,96)
            for _ in range(25): c=(lo+hi)/2; lo,hi=v[v<c].mean() if (v<c).any() else lo,v[v>=c].mean() if (v>=c).any() else hi
            c=lo+(hi-lo)*r.get('at',.5); on=((q>c)&(m>.3)).astype(np.uint8); n,l,z,_=cv2.connectedComponentsWithStats(on); keep=np.zeros(n,np.uint8); keep[1:]=z[1:,4]>=r.get('least',40)*s*s; on=cv2.morphologyEx(keep[l],cv2.MORPH_CLOSE,np.ones((3,3),np.uint8)); m=m*step(cv2.GaussianBlur(on.astype(np.float32),(0,0),max(1.,1.7*s)),.24,.76)
        elif d=='skin': X=skin(I,A,m,r.get('wide',31))
        elif d=='grey': g=I.max(2,keepdims=True)*r.get('lift',1.0); X=np.minimum(g,240)*np.float32([.965,.985,1.])
        elif d=='fill': X=cv2.inpaint(np.clip(I,0,255).astype(np.uint8),(m>.05).astype(np.uint8),r.get('reach',5)*s,cv2.INPAINT_TELEA).astype(np.float32); g=np.random.default_rng(1).normal(0,r.get('grain',1.2),I.shape[:2]).astype(np.float32)[...,None]; X=X+g
        elif d=='copy': dx,dy=r['by']; X=cv2.warpAffine(I.astype(np.float32),np.float32([[1,0,dx*s],[0,1,dy*s]]),(w,h),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
        elif d=='white': X=np.full_like(I,255)
        elif d=='own': X=r['fn'](I,A,m,t)
        I=put(I,X,m*r.get('k',1.)); done+=1
        if r.get('rim'):           # the thin coloured edge that is left round a new white area: its colour (not its light) is taken from what lies just outside
            b=(m>.35).astype(np.uint8); k=lambda q: cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*int(np.ceil(q))+1,)*2); e=max(1.,r['rim']*s); ring=(cv2.dilate(b,k(e))>0)&(b==0); far=((cv2.dilate(b,k(e+5*s))>0)&(cv2.dilate(b,k(e))==0)).astype(np.float32)
            L=lab(np.clip(I,0,255)); wt=cv2.GaussianBlur(far,(0,0),2.2*s)+1e-6; N=L.copy()
            for c in(1,2): N[...,c]=cv2.GaussianBlur(L[...,c]*far,(0,0),2.2*s)/wt
            ok=ring&(wt>1e-3); fuller=np.hypot(L[...,1],L[...,2])>np.hypot(N[...,1],N[...,2]); N=cv2.cvtColor(N,cv2.COLOR_LAB2BGR)*255; I=put(I,N,cv2.GaussianBlur((ok&fuller).astype(np.float32),(0,0),.4*s+.2))
    return I,done
def files(R): return sorted({f for r in R for g in r['of'].split() for f in BY.get(g,[]) if 'only' not in r or r['only'] in f})
def job(x):
    p,out,f=x; cv2.setNumThreads(1); I,n=mend(f,load(p))
    if n: save(out,f,I)
    return f,n
if __name__=='__main__':
    grid=int(os.environ.get('GRID','0')); p=sys.argv[1]; R=load(p); part=lambda f,L: not L or any(q in f for q in L)
    if sys.argv[2]=='look':
        name=sys.argv[3]; x0,y0,x1,y1=[float(v) for v in sys.argv[4:8]]; sc=float(sys.argv[8]) if len(sys.argv)>8 else 2.; L=[f for f in files(R) if part(f,sys.argv[9:])]; rows=[]
        for f in L[:8]:
            I=pic(f); J_,n=mend(f,R); A=orig(f); q=T(f)([(x0,y0),(x1,y1)]); a,b=[int(max(0,v)) for v in q[0]]; c,d=[int(min(m,v)) for v,m in zip(q[1],(I.shape[1],I.shape[0]))]
            if c-a<8 or d-b<8: continue
            s=sc*(x1-x0)/(q[1][0]-q[0][0]); cut=[cv2.resize(np.clip(i[b:d,a:c],0,255).astype(np.uint8),None,fx=s,fy=s,interpolation=cv2.INTER_CUBIC) for i in(I,J_,A)]; 
            if grid:
                for i in cut:                      # a line every 20 pixels of the first photo, numbered, to read off coordinates
                    k0=s*(q[1][0]-q[0][0])/(x1-x0); ox=(q[0][0]-a)*s; oy=(q[0][1]-b)*s
                    for v in range(int(x0//grid*grid),int(x1)+1,grid):
                        X=int((v-x0)*k0+ox); 
                        if 0<=X<i.shape[1]: cv2.line(i,(X,0),(X,i.shape[0]),(255,255,0),1); cv2.putText(i,str(v),(X+2,10),cv2.FONT_HERSHEY_SIMPLEX,.33,(255,0,0),1,cv2.LINE_AA)
                    for v in range(int(y0//grid*grid),int(y1)+1,grid):
                        Y=int((v-y0)*k0+oy)
                        if 0<=Y<i.shape[0]: cv2.line(i,(0,Y),(i.shape[1],Y),(255,255,0),1); cv2.putText(i,str(v),(1,Y-2),cv2.FONT_HERSHEY_SIMPLEX,.33,(255,0,0),1,cv2.LINE_AA)
            bar=np.full((18,sum(i.shape[1] for i in cut)+12,3),60,np.uint8); cv2.putText(bar,f,(3,13),cv2.FONT_HERSHEY_SIMPLEX,.4,(255,255,255),1,cv2.LINE_AA); g=np.full((cut[0].shape[0],6,3),70,np.uint8); rows.append(np.vstack([bar,np.hstack([cut[0],g,cut[1],g,cut[2]])]))
        w=max(r.shape[1] for r in rows); rows=[np.hstack([r,np.full((r.shape[0],w-r.shape[1],3),40,np.uint8)]) for r in rows]; os.makedirs('look',exist_ok=True); M=np.vstack(rows); cv2.imwrite(f'look/{name}.jpg',M,[1,90]); print(name,M.shape,[f for f in L])
    else:
        from multiprocessing import Pool
        L=[f for f in files(R) if part(f,sys.argv[3:])]
        with Pool(2) as P: D=P.map(job,[(p,sys.argv[2],f) for f in L],chunksize=2)
        print(len(D),'pictures;',sum(1 for f,n in D if not n),'not touched')
