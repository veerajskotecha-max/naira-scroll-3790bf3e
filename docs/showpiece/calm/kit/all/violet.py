"""Violet, lilac and pink stones had lost their blue on white. The difference alone is added to the picture as it is now, so what was mended stays mended.
python3 violet.py find | apply  (found.json; pictures before: wb/)"""
import sys,os,json,cv2,numpy as np; import white2,white3
from multiprocessing import Pool
R=white2.R; S=white2.S
def one(x):
    k,r=x; cv2.setNumThreads(1)
    if R[k].get(r) is None or not os.path.exists(f'w/{k}-{r}.png'): return
    I=cv2.imread(S+f'stones/all/{k}__{R[k][r]}.jpg'); a=white2.alpha(k,r,I.shape[:2])
    if a is None: return
    n=white2.NEAR.get(k,70) if r=='w' else 70; g=1.03 if k=='baroque-shell-bracelet' and r=='w' else None
    o,_=white2.white(I,a,n,g); q,_=white3.white(I,a,n,g); d=q.astype(np.float32)-o; m=(d.max(2)>10)&(a>.5); share=m.sum()/max((a>.5).sum(),1)
    if share<.01: return
    w=cv2.imread(f'wb/{k}-{r}.png') if os.path.exists(f'wb/{k}-{r}.png') else cv2.imread(f'w/{k}-{r}.png')
    if w.shape!=o.shape: return k,r,round(float(share),3),'shape'
    off=float(np.abs(w.astype(np.float32)-o)[a>.5].mean())
    if sys.argv[1]=='apply' and off<12:
        if not os.path.exists(f'wb/{k}-{r}.png'): cv2.imwrite(f'wb/{k}-{r}.png',w)
        cv2.imwrite(f'w/{k}-{r}.png',np.clip(w+d,0,255).round().astype(np.uint8))
    return k,r,round(float(share),3),round(off,1)
if __name__=='__main__':
    os.makedirs('wb',exist_ok=True); A=[(k,r) for k in R for r in R[k] if r[0] in 'wcv']
    with Pool(4) as P: L=[x for x in P.imap_unordered(one,A,chunksize=4) if x]
    L.sort(key=lambda x:-x[2]); json.dump(L,open('found.json','w')); print(len(A),len(L)); print(*[' '.join(map(str,x)) for x in L],sep='\n')
