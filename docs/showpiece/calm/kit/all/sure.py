"""The same cut-outs, but nothing beside them is taken for the piece: python3 sure.py <reach> <handle:role> ... -> e2/"""
import sys,cv2,numpy as np; import outline as T; W=T.W
OFF={'marquise-riviere-necklace:w':[[(440,772),(458,769),(462,775),(467,773.5),(478,772),(482,776),(483,783),(488,784),(494,782.5),(503,781.5),(512,776),(517,776),(520,779),(525,779.5),(529,776),(533,780),(534,786),(537,788),(541,785.5),(544,778),(548,771),(553,767),(557,772),(562,770),(580,770),(580,810),(500,810),(440,800)]]}
r0=int(sys.argv[1])
for k in sys.argv[2:]:
    h,r=k.split(':'); I=cv2.imread(W.S+f'stones/all/{h}__{W.R[h][r]}.jpg'); a=W.alpha(h,r,I.shape[:2]); a=np.clip((W.solid(a)-.32)/.5,0,1)
    for P in OFF.get(k,[]): m=np.zeros(I.shape[:2],np.uint8); cv2.fillPoly(m,[np.round(np.array(P)*16).astype(np.int32)],255,cv2.LINE_AA,4); a=np.minimum(a,1-m/255.)
    a=a.astype(np.float32); o,_=T.white(I,a,r0); cv2.imwrite(f'e2/{h}-{r}.png',o); cv2.imwrite(f'e2/{h}-{r}-a.png',(a*255).astype(np.uint8))
