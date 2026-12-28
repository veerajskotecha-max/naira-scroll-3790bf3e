"""Parts of bracelets cut from the shop's full-size worn photos (SAM, helped by colour): PYTHONPATH=py:../models:on python3 on/bcut.py <name> ... -> on/bc/<name>-cut.png (piece + outline, crop of the photo) + .json (place of the crop), -see.jpg
Recipes in on/bcdata.py, points in thousandths of the photo's width."""
import cv2,json,os,sys,numpy as np; sys.path[:0]=['on','py','../models']
disk=lambda r:cv2.getStructuringElement(2,(2*r+1,)*2); sig=lambda m:1/(1+np.exp(-m)); sm=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); lab=lambda I:cv2.cvtColor((I.clip(0,255)/255).astype(np.float32),cv2.COLOR_BGR2LAB)
def P(**k): return k
exec(open('on/bcdata.py').read())
def full(src): f=f'on/full/{src}.jpg'; return cv2.imread(f if os.path.exists(f) else f'../ref/img/{src}.jpg')
def refine(I,M,r=5,eps=2e-4):
    g=cv2.cvtColor(I,cv2.COLOR_BGR2GRAY).astype(np.float32)/255; b=lambda x:cv2.blur(x,(2*r+1,)*2); mg,mm=b(g),b(M); a=(b(g*M)-mg*mm)/(b(g*g)-mg*mg+eps); q=b(a)*g+b(mm-a*mg); return np.where((M>.02)&(M<.98)|(np.abs(q-M)<.4),q,M).clip(0,1)
def poly(shape,L,U,X0,Y0,soft=.8,curve=False):
    z=np.zeros(shape,np.float32)
    for p in L:
        if p[0]=='o': _,x,y,rx,ry,*t=p; q=np.linspace(0,2*np.pi,90,endpoint=False); t=np.radians(t[0] if t else 0); p=np.stack([x+rx*np.cos(q)*np.cos(t)-ry*np.sin(q)*np.sin(t),y+rx*np.cos(q)*np.sin(t)+ry*np.sin(q)*np.cos(t)],1)
        elif curve:
            from wfix import smooth
            p=smooth(p)
        cv2.fillPoly(z,[np.round((np.asarray(p,float)*U-[X0,Y0])*16).astype(np.int32)],1.,cv2.LINE_AA,4)
    return cv2.GaussianBlur(z,(0,0),soft) if soft else z
def cut(n):
    import sam
    r=C_[n]; I=full(r['src']); U=I.shape[1]/1000; x0,y0,x1,y1=r['box']; p=r.get('pad',.12)*max(x1-x0,y1-y0); X0,Y0,X1,Y1=[int(round(v)) for v in (max(0,(x0-p)*U),max(0,(y0-p)*U),min(I.shape[1],(x1+p)*U),min(I.shape[0],(y1+p)*U))]; C=I[Y0:Y1,X0:X1]; H,W=C.shape[:2]
    if r.get('heal'): C=cv2.inpaint(C,(poly((H,W),r['heal'],U,X0,Y0,0)>.02).astype(np.uint8),r.get('heal_r',4),cv2.INPAINT_TELEA) # pointer dots and lines of a size card
    f=lambda L:[((x*U-X0)/W,(y*U-Y0)/H) for x,y in L]; M=np.zeros((H,W),np.float32); e=sam.embed('bc-'+r.get('emb',n),C,3) if r.get('parts') else None
    for pt in r.get('parts',[]):
        pin,pout=pt.get('in',[]),pt.get('out',[]); bx=pt.get('box'); b=None if bx is None else (*f([bx[:2]])[0],*f([bx[2:]])[0]); best=None
        for i in range(3):
            if pt.get('pick') is not None and i!=pt['pick']: continue
            j,iou=sam.mask(e,f(pin)+f(pout),[1]*len(pin)+[0]*len(pout),box=b,pick=i); s=sig(j); at=lambda L:[s[min(H-1,max(0,int(y*H))),min(W-1,max(0,int(x*W)))]>.5 for x,y in f(L)]; c=np.mean(at(pin)) if pin else 1; o=np.mean(at(pout)) if pout else 0; sc=float(iou[i])*c*(1-.7*o)-(.4 if (s>.5).mean()>.75 else 0)
            if best is None or sc>best[0]: best=(sc,s,c,o,i)
        print(f"  {n} part {pin[:1]} fit {best[0]:.2f} covers {best[2]:.2f} outside {best[3]:.2f} pick {best[4]}",flush=True); m=best[1]
        if bx is not None: q=np.zeros_like(m); a0,b0=int(bx[0]*U-X0-3),int(bx[1]*U-Y0-3); q[max(b0,0):int(bx[3]*U-Y0+4),max(a0,0):int(bx[2]*U-X0+4)]=1; m=m*q
        M=np.maximum(M,m)
    if r.get('draw'): M=np.maximum(M,poly((H,W),r['draw'],U,X0,Y0,.6,r.get('curve',True)))
    A=refine(C,M,r.get('r',4)) if r.get('refine',True) else M
    if r.get('key'): # light pavé over darker skin; close: gaps between small stones stay filled
        lo,hi,cl=r['key']; L=lab(cv2.GaussianBlur(C,(0,0),.6)); q=np.maximum(sm(L[...,0],lo,hi),sm(-L[...,1],4,14)); q=cv2.morphologyEx(q.astype(np.float32),cv2.MORPH_CLOSE,disk(cl)); A=A*q
    if r.get('hue2'): # gold wires over skin: skin is redder than gold
        L=lab(cv2.GaussianBlur(C,(0,0),.7)); hu=np.degrees(np.arctan2(L[...,2],L[...,1])); w=np.maximum(sm(hu,*r['hue2']),sm(L[...,0],*r.get('lit',(74,84)))); z=poly((H,W),r['hue_in'],U,X0,Y0,1.5) if r.get('hue_in') else 1.; A=A*(1-z*(1-w))
    if r.get('not'): A=A*(1-poly((H,W),r['not'],U,X0,Y0,r.get('nsoft',.8),r.get('ncurve',False)))
    if r.get('only'): A=A*poly((H,W),r['only'],U,X0,Y0,.8)
    if r.get('add'): A=np.maximum(A,poly((H,W),r['add'],U,X0,Y0,.8,r.get('curve',True)))
    a=(A>.4).astype(np.uint8); k,l,s,_=cv2.connectedComponentsWithStats(a); keep=np.isin(l,[i for i in range(1,k) if s[i,4]>r.get('speck',.001)*a.sum()]).astype(np.uint8); A=A*cv2.dilate(keep,disk(3))
    cv2.imwrite(f'on/bc/{n}-cut.png',np.dstack([C,(A*255).round().astype(np.uint8)])); json.dump({'at':[X0,Y0],'src':r['src'],'w':I.shape[1]},open(f'on/bc/{n}.json','w')); g=np.full_like(C,(200,60,30)); v=(C*A[...,None]+g*(1-A[...,None])); z=max(1,round(700/W)); v=np.hstack([C.astype(np.float32),v]); cv2.imwrite(f'on/bc/{n}-see.jpg',cv2.resize(v,None,fx=z,fy=z,interpolation=cv2.INTER_CUBIC).clip(0,255).astype(np.uint8),[1,90]); print(n,C.shape,'zoom',z,flush=True)
if __name__=='__main__':
    for n in sys.argv[1:]: cut(n)
