"""one picture file for each other colour of a piece (her in it, the try-on, and where the shop has none the piece on white) and app3/src/worn.json, which says what is where.  PYTHONPATH=py python3 r25/vpack.py"""
import json,cv2,numpy as np,sys; sys.path[:0]=['r25']
from vcolour import JOBS,lab,stones,sample,tones,curve,FAM,GOLD,smooth,o_lim
from vcut import M,C,T,cut
from PIL import Image
W=900
def white(I): return np.dstack([I,np.full(I.shape[:2],255,np.uint8)]) if I.shape[2]==3 else I
def wide(I,w=W): s=w/I.shape[1]; return I if I.shape[1]==w else cv2.resize(I,(w,round(I.shape[0]*s)),interpolation=cv2.INTER_AREA if s<1 else cv2.INTER_CUBIC)
def metal(I):
    """a gold piece on white in silver"""
    L=lab(I[...,:3]); c=np.hypot(L[...,1],L[...,2]); w=smooth(c,2.5,8); k=np.ones((5,5)); w=cv2.GaussianBlur(cv2.dilate(w.astype(np.float32),k),(0,0),1.2)[...,None]; l=L[...,0]; t=L.copy(); n=np.clip(l*1.06+5,0,100); t[...,0]=np.clip(50+(n-52)*1.12,3,99.3); t[...,1]=L[...,1]*.05+.4; t[...,2]=L[...,2]*.07+1.2
    R=np.clip(cv2.cvtColor((L*(1-w)+t*w).astype(np.float32),cv2.COLOR_LAB2BGR)*255,0,255).round().astype(np.uint8); return np.dstack([R,I[...,3]]) if I.shape[2]==4 else R
def stone(I,src,fam,ref,**o):
    L=lab(I[...,:3]); w=cv2.GaussianBlur(stones(L,src).astype(np.float32),(0,0),.7); q=tones(sample(ref,None),fam); P=curve(q); s=L[w>.5][:,0]; lo,hi=np.percentile(s,[2,98]); tl,th=np.percentile(q[:,0],[3,97]); u=np.clip((L[...,0]-lo)/(hi-lo),0,1.1); n=tl+(th-tl)*u**o.get('gamma',1); n=np.clip(n+o.get('bright',0)+o.get('crisp',0)*(L[...,0]-cv2.GaussianBlur(L[...,0],(0,0),5)),2,98); t=L.copy(); t[...,0]=n; t[...,1]=np.interp(n,P[:,0],P[:,1]); t[...,2]=np.interp(n,P[:,0],P[:,2]); w=w[...,None]
    return np.clip(cv2.cvtColor((L*(1-w)+t*w).astype(np.float32),cv2.COLOR_LAB2BGR)*255,0,255).round().astype(np.uint8)
Q=lambda h:{**C.get(h,{}),**M[h]}
TWIN={('droplet-open-cuff','Silver'):'p/s-121.webp#4.24667,1.25000,6.75333',('kiss-knot-bangle','Silver'):'p/x-2.webp#2.51333,1.25000,5.02000'} # its photograph here is one that the piece has already
STILL={('kiss-knot-bangle','Silver'):lambda h:metal(cut(Q(h)['small']['src'])),('granule-dome-ring','Silver'):lambda h:metal(cut(Q(h)['whole']['src'])),('tubogas-dome-ring','Silver'):lambda h:metal(cut(Q(h)['whole']['src'])),
 ('baguette-tennis-bracelet','Crystal'):lambda h:stone(cut(Q(h)['whole']['src'])[...,:3],'red','clear','p/crystal-piece.webp',crisp=.7,gamma=.9,bright=3),('clover-garland-bracelet','Sky Blue'):lambda h:stone(cut(Q(h)['whole']['src'])[...,:3],'pink','blue','p/s-016.webp#0.00000,1.25000,6.32667')}
SAME={('granule-dome-ring','s')}
def pack(h,say,parts):
    """parts: name -> picture; under one another, each as wide as the file, with a little room between"""
    y=0; at={}; rows=[]
    for n,I in parts:
        I=white(I); I=I if n in('t',) and I.shape[1]<=W else wide(I); w0=I.shape[1]
        if n=='t': I=cv2.copyMakeBorder(I,0,0,0,W-w0,cv2.BORDER_CONSTANT,value=(0,0,0,0))
        at[n]=(y,I.shape[0],w0); rows+=[I,np.zeros((8,W,4),np.uint8)]; y+=I.shape[0]+8
    S=np.vstack(rows[:-1]); H=S.shape[0]; f=f"on-{h}-{say.lower().replace(' ','-')}.webp"; Image.fromarray(cv2.cvtColor(S,cv2.COLOR_BGRA2RGBA)).save('app3/public/p/'+f,quality=82,method=6,alpha_quality=88); r={}
    for n,(t,tall,w0) in at.items(): r[n]=f"p/{f}#0.00000,{t/H:.5f},{w0/W:.5f},{tall/H:.5f}" if n=='t' else f"p/{f}#{t/W:.5f},{tall/W:.5f},{H/W:.5f}"
    return r,f
if __name__=='__main__':
    import os; out={}; sz=0; V=[]; AT=json.load(open('r25/real/focus.json'))
    todo=[(h,s) for h in JOBS for s in JOBS[h]]+[('clover-garland-bracelet','Sky Blue')]
    for h,say in todo:
        P=[]
        if (h,say)[1]!='Sky Blue':
            s=cut({**Q(h)['her']}['on']) if (h,'s') in SAME else cv2.imread(f'r25/v/out/{h}~{say}-s.png',-1); P.append(('s',s))
            if h=='kiss-knot-bangle': P.append(('n',cv2.imread(f'r25/v/out/{h}~{say}-n.png',-1)))
            t=cv2.imread(f'r25/v/out/{h}~{say}-t.png',-1); k=min(1,.82 if T[h].get('arm') else 1,W/t.shape[1]); P.append(('t',cv2.resize(t,None,fx=k,fy=k,interpolation=cv2.INTER_AREA) if k<1 else t))
        if (h,say) in STILL:
            I=STILL[h,say](h); P.append(('w',I)); V.append(wide(white(I)[...,:3],450))
            if h=='kiss-knot-bangle': J=metal(cut(Q(h)['jewel']['src'])); P.append(('j',J)); V.append(wide(white(J)[...,:3],450))
        r,f=pack(h,say,P); sz+=os.path.getsize('app3/public/p/'+f); e={}
        if 's' in r: e['her']={'on':r['s'],'near':r.get('n',r['s']),'src':r['t'],'in':'Gold and Silver' if h=='granule-dome-ring' else say}
        if (h,say) in TWIN: e['her']['twin']=TWIN[h,say]
        if f'{h}|{say}' in AT: e['her'].update(fx=AT[f'{h}|{say}'][0],fy=AT[f'{h}|{say}'][1])
        if 'w' in r: b=Q(h)['small'] if h=='kiss-knot-bangle' else Q(h)['whole']; e['whole']={'src':r['w'],'thumb':r['w'],'ar':b['ar'],'box':b['box']}; e['tile']=r['w']
        if 'j' in r: e['jewel']=r['j']
        out.setdefault(h,{})[say]=e
    k=Q('kiss-knot-bangle'); out['kiss-knot-bangle']['Gold']={'whole':k['whole'],'tile':k['tile']['piece']}
    json.dump(out,open('app3/src/worn.json','w'),separators=(',',':'),ensure_ascii=False); print(len(todo),'files',sz//1024,'KB'); m=max(v.shape[0] for v in V); cv2.imwrite('q/vstill.jpg',np.hstack([cv2.copyMakeBorder(v,0,m-v.shape[0],0,10,cv2.BORDER_CONSTANT,value=(255,)*3) for v in V]),[1,90])
