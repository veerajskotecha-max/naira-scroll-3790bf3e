"""The repairs, one by one: PYTHONPATH=py:../models:../all python3 on/fixes.py try|write <key> ...   -> on/fx/<handle>-<role>-<n>.png and a sheet"""
import cv2,numpy as np,sys,os,json,time; sys.path[:0]=['on','q','../models','../all']
from fixlib import *
S=1.4
def show(key,J,A,X,T,w=900):
    h=T.shape[0]; V=cv2.resize(X,(T.shape[1],h),interpolation=cv2.INTER_AREA); a=cv2.resize((A*255).astype(np.uint8),(T.shape[1],h)); cv2.imwrite('on/fx/'+key.replace(':','-')+'-see.jpg',np.vstack([np.hstack([V,T]),np.hstack([J,cv2.merge([a,a,a])])]),[1,92])
def twin(bad,good,src=None):
    """the same photo is right in another picture: that one laid into the place of the wrong one"""
    X,T,_=frame(bad,1.4); G=picture(entry(good)['src']) if src is None else src; D=between(good,bad)*1.; W=T.shape[1]; g=G.shape[1]; D[:,:2]*=(W/900)*(900/g); D[:,2]*=W/900; J=cv2.warpAffine(G,D,(W,T.shape[0]),flags=cv2.INTER_AREA if np.hypot(D[0,0],D[1,0])<1 else cv2.INTER_CUBIC,borderValue=(255,255,255)); A=np.ones(X.shape[:2],np.float32); show(bad,J,A,X,T); return J,A,X,T
def patch(key,f,S=1.4):
    """only one part of the picture anew"""
    X,T,_=frame(key,S); O=cv2.resize(T,X.shape[1::-1],interpolation=cv2.INTER_CUBIC).astype(np.float32)/255; A=np.zeros(X.shape[:2],np.float32); O,A=f(O,A,X); q=cv2.resize(cv2.dilate((A>.01).astype(np.uint8),disk(3)).astype(np.float32),T.shape[1::-1],interpolation=cv2.INTER_AREA); q=cv2.GaussianBlur(q,(0,0),1.)[...,None]; J=(lay(O,T)*q+T*(1-q)).round().astype(np.uint8); show(key,J,A,X,T); return J,A,X,T
NOWAIT=set()
FIX={}
def fix(key):
    def d(f): FIX[key]=f; return f
    return d
GILT={}; GILT_NO={}   # pieces of plain gold: how far their white lights stay a pale gold on white, and where not (stones)
def std(key,o,after=None,S=S,alpha=None,photo=None,**kw):
    X,T,_=frame(key,S); X=X if photo is None else photo; f='on/fx/'+key.replace(':','-')+'-A.npy'
    if alpha is not None: A=alpha
    elif os.environ.get('RE') and os.path.exists(f): A=np.load(f).astype(np.float32)/255
    else: A=solve(key.replace(':','-'),X,S,o,T)[0]; np.save(f,(A*255).round().astype(np.uint8))
    A=clean(A,S,o.get('isle',70))
    if o.get('add'): A=np.maximum(A,o['add'](A.shape))
    if o.get('fade'): A=fade(A,S,o['fade'])
    for ax,a,b in o.get('out',[]):   # where the photo ends the piece goes out softly: nothing at a, all at b
        q=(np.arange(A.shape[1])[None,:] if ax=='x' else np.arange(A.shape[0])[:,None])/S; A=A*sm(q,a,b).astype(np.float32)
    kw.setdefault('gilt',GILT.get(key,0.)); kw.setdefault('gilt_no',GILT_NO.get(key))
    O=white(X,A,S,**kw)
    if after: O,A=after(O,A,X)
    J=lay(O,T); show(key,J,A,X,T); return J,A,X,T
exec(open('on/fixdata.py').read())
if __name__=='__main__':
    for k in sys.argv[2:]:
        n='../models/emb/fx-'+k.replace(':','-')+'.npz'
        while k not in NOWAIT and not os.path.exists(n) and k.split(':')[0] not in ('emerald-halo-c-hoops-x',) and not k.startswith(('crystal-baguette-bracelet:','navy-b','noir-b','pink-b','rouge-b')): time.sleep(3)
        time.sleep(.5); t=time.time()
        try: J,A,X,T=FIX[k]()
        except Exception as e: import traceback; print('!!',k,repr(e)[:300],traceback.format_exc()[-400:],flush=True); continue
        cv2.imwrite('on/fx/'+k.replace(':','-')+'.png',J); print(k,J.shape,round(time.time()-t),'s',flush=True)
        if sys.argv[1]=='write': from strip import put; put(entry(k)['src'],J)
