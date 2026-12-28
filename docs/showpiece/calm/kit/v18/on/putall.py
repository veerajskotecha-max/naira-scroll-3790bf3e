"""The repaired pictures into the trial, in the places of the old ones (first copy of every file kept in q/keep-s/).
PYTHONPATH=py:../models:../all python3 on/putall.py [dry] <key> <key> ...      with no key: every one in on/good.txt
Every file is made from its untouched first copy, so ALL keys of a file must be given together (on/good.txt has them all)."""
import sys,os,json,shutil,collections,cv2,numpy as np
sys.path[:0]=['on','q','../models','../all']
from fix import entry
from PIL import Image
Q=int(os.environ.get('Q',88))
P='app3/public/'
TRUE=json.load(open('q/truekeys.json'))
def main(keys,dry=False):
    by=collections.defaultdict(list)
    SIDE=json.load(open('on/softside.json'))
    FOOT=json.load(open('on/softfoot.json'))   # the same at its foot
    TOP=json.load(open('on/softtop.json'))   # strands that run out of the photo at its top: they go out softly there; from, to in widths of the picture
    for k in keys:
        f='on/fx/'+k.replace(':','-')+'.png'; t=f.replace('on/fx/','on/true/'); J=cv2.imread(t if k in TRUE and os.path.exists(t) else f)   # with the stones' own colour (trueall.py) if there is one
        if J is None: print('!! no picture',k); continue
        src=entry(k)['src']; by[src.partition('#')[0]].append((k,src,J))
    for k in [*SIDE,*FOOT]:   # and those that need nothing but a soft end at one side
        if k not in keys and len(keys)>40: src=entry(k)['src']; by[src.partition('#')[0]].append((k,src,None))
    for f,L in by.items():
        keep='q/keep-s/'+os.path.basename(f)
        if not dry and not os.path.exists(keep): shutil.copy(P+f,keep)
        I=cv2.imread(keep if os.path.exists(keep) and f!='p/s-063.webp' else P+f,-1); h,w=I.shape[:2]; I=I[...,:3].copy() if I.ndim==3 and I.shape[2]==3 else I
        if I.shape[2]==4: a=I[...,3:].astype(np.float32)/255; I=(I[...,:3]*a+255*(1-a)).round().astype(np.uint8)
        for k,src,J in L:
            part=src.partition('#')[2]
            if not part and J is not None and J.shape[1]>w: w,h=J.shape[1],J.shape[0]; I=np.full((h,w,3),255,np.uint8)   # written anew, larger (BIG in fix.py)
            if not part: y0,y1=0,h
            else: n=[float(v) for v in part.split(',')]; assert len(n)==3,(k,src); y0,y1=round(n[0]*w),round((n[0]+n[1])*w)
            if J is None: J=I[y0:y1].copy()
            if J.shape[:2]!=(y1-y0,w): print('  size',k,J.shape[:2],'->',(y1-y0,w)); J=cv2.resize(J,(w,y1-y0),interpolation=cv2.INTER_AREA if J.shape[1]>w else cv2.INTER_CUBIC)
            if k in TOP:
                f0,f1=TOP[k]; q=np.clip((np.arange(J.shape[0])/J.shape[1]-f0)/(f1-f0),0,1); q=(q*q*(3-2*q))[:,None,None]; J=(J*q+255*(1-q)).round().astype(np.uint8)
            if k in SIDE:   # and where a strand runs out at its left (from < to) or at its right (both counted from there)
                f0,f1,right=(SIDE[k]+[0])[:3]; q=np.arange(J.shape[1])/J.shape[1]; q=q[::-1] if right else q; q=np.clip((q-f0)/(f1-f0),0,1); q=(q*q*(3-2*q))[None,:,None]; J=(J*q+255*(1-q)).round().astype(np.uint8)
            if k in FOOT:
                f0,f1=FOOT[k]; q=np.clip(((J.shape[0]-1-np.arange(J.shape[0]))/J.shape[1]-f0)/(f1-f0),0,1); q=(q*q*(3-2*q))[:,None,None]; J=(J*q+255*(1-q)).round().astype(np.uint8)
            I[y0:y1]=J
        if dry: print('would write',f,[k for k,_,_ in L]); continue
        b=os.path.getsize(keep); Image.fromarray(I[...,::-1]).save(P+f,'WEBP',quality=Q,method=6); print(f,b//1024,'->',os.path.getsize(P+f)//1024,'KB',[k for k,_,_ in L])
if __name__=='__main__':
    a=sys.argv[1:]; dry=a[:1]==['dry']; a=a[1:] if dry else a; G=[l.strip() for l in open('on/good.txt') if l.strip() and not l.startswith('#')]; main(a or G+[k for k in TRUE if k not in G],dry)
