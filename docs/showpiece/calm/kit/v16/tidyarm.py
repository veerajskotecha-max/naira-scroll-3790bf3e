"""Leftovers at the outline of the cut-out arms (another arm behind hers, a dark strip of her dress, half a thumb): taken off along her own edge; where a hand ends at the photo's own border its edge is rounded and turns away softly.
PYTHONPATH=py python3 r25/tidyarm.py [handles] : q/o-before20 -> w1/o, q/tidyarm.jpg"""
import sys,os,cv2,numpy as np
F=[(600,540),(566,598),(541,626),(516,657),(492,690),(472,714),(454,739),(432,766),(407,797),(377,831),(352,857),(322,887),(297,909),(262,938),(227,966),(207,987),(153,1032),(133,1058),(113,1092),(97,1128),(84,1152),(60,1200),(-60,1200),(-60,400),(560,400)]
FAM={'clover-chain-bracelet':1,'fine-tennis-bracelet':1,'heartbead-bracelet':1,'marquise-wheat-cuff':1,'triple-dawn-cuff':1,'droplet-open-cuff':1,'lumiere-oval-bracelet':1}
S={'pear-point-open-cuff':[('off',[(450,893),(431,915),(396,947),(361,978),(327,1012),(292,1040),(257,1066),(228,1094),(208,1117),(172,1147),(142,1178),(102,1227),(72,1272),(52,1303),(40,1338),(-50,1338),(-50,800),(400,800)])],
'aquarelle-riviere-bracelet':[('off',[(740,296),(778,268),(803,240),(833,200),(862,162),(880,140),(906,108),(935,60),(700,60),(700,290)])],
'lumiere-solitaire-bracelet':[('off',[(880,492),(845,508),(822,524),(806,548),(790,578),(777,608),(766,637),(768,648),(800,690),(980,600),(950,480)])],
'riviere-of-light-bracelet':[('off',[(1010,432),(985,446),(950,466),(925,478),(905,496),(885,520),(868,544),(850,572),(846,582),(900,640),(1100,560),(1060,430)]),('round',[(1000,40),(1040,68),(1075,86),(1099,116),(1110,155),(1113,200),(1111,245),(1105,295),(1096,335),(1080,368),(1062,396),(1054,425),(1070,470),(1180,470),(1180,0),(1000,0)])],
'ribbon-bead-bracelet':[('round',[(470,175),(511,144),(545,120),(585,109),(630,105),(675,109),(718,121),(752,143),(775,175),(789,215),(797,255),(801,290),(911,290),(911,0),(500,0)])],
'torsade-pearl-cuff':[('off',[(30,296),(70,308),(110,326),(150,342),(180,350),(200,345),(212,330),(228,318),(250,322),(262,340),(255,362),(243,392),(232,425),(222,452),(214,480),(205,500),(60,520),(20,300)])],
'garnet-cable-cuff':[('off',[(1000,590),(976,611),(938,641),(908,680),(883,720),(862,760),(841,800),(838,812),(870,850),(1050,760),(1050,600)]),('off',[(622,592),(612,620),(598,648),(580,652),(560,600),(600,560)]),('off',[(566,700),(556,718),(546,736),(532,768),(517,792),(500,808),(470,790),(500,690),(545,696)])],
'blush-station-bracelet':[('round',[(560,84),(587,74),(610,52),(642,33),(688,18),(740,9),(790,5),(841,2),(841,-40),(480,-40)])]}
for h in FAM: S[h]=[('off',F)]
def poly(P,H,W,n=4): m=np.zeros((H*n,W*n),np.uint8); cv2.fillPoly(m,[np.round((np.array(P,float)+.5)*n).astype(np.int32)],255); return cv2.resize(m,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255
INK=np.array([.03,.065,.17],np.float32)*255; PX=48.
def cast(a):
    f=lambda r,dx,dy,o: cv2.warpAffine(cv2.GaussianBlur(a,(0,0),r*PX),np.float32([[1,0,dx*PX],[0,1,dy*PX]]),a.shape[::-1],borderMode=cv2.BORDER_REPLICATE)*o
    return 1-(1-f(.12,.05,.10,.42))*(1-f(.62,.28,.55,.40)) # the same soft shade w1/pack.py lays
def go(h,A):
    H,W=A.shape[:2]; A=A.astype(np.float32); k=np.array([W/1428,H/1240]) if h in FAM else np.array([1.,1.]); al=A[...,3]/255; a=np.clip((al-.70)/.26,0,1).astype(np.float32); a=np.where(al>.96,1,a); s0=cast(a); a=np.clip((al-s0)/np.maximum(1-s0,.05),0,1)*(a>0); B=A[...,:3].copy(); q=(a>.02)&(a<.98); B[q]=((A[...,:3]*al[...,None]-INK*(s0*(1-a))[...,None])/np.maximum(a,.02)[...,None])[q]; B=B.clip(0,255)
    M=np.zeros((H,W),np.float32)
    for how,P in S[h]:
        m=cv2.GaussianBlur(poly(np.array(P,float)*k,H,W),(0,0),.9); M=np.maximum(M,m)
        if how=='round': e=cv2.distanceTransform((m<.5).astype(np.uint8),cv2.DIST_L2,5); w=.16*np.exp(-(e/9)**2)+.13*np.exp(-(e/30)**2); B*=1-w[...,None]*np.array([1.,.92,.78])
    n=a*(1-M); s=cast(n.astype(np.float32)); out=n+s*(1-n); C=(B*n[...,None]+INK*(s*(1-n))[...,None])/np.maximum(out,1e-4)[...,None]; out[out<.014]=0
    near=cv2.GaussianBlur((cv2.distanceTransform((M<.02).astype(np.uint8),cv2.DIST_L2,5)<3.2*PX).astype(np.float32),(0,0),14)[...,None]; N=np.dstack([C,out*255]); keep=(a>.98)&(M<.001); N[keep,3]=A[keep,3]; N[keep,:3]=B[keep]
    P0=A.copy(); P0[...,:3]*=A[...,3:]/255; P1=N.copy(); P1[...,:3]*=N[...,3:]/255; O=P0*(1-near)+P1*near; O[...,:3]=np.where(O[...,3:]>.5,O[...,:3]*255/np.maximum(O[...,3:],.5),0); return O.clip(0,255).round().astype(np.uint8)
if __name__=='__main__':
    os.makedirs('q/o-before20',exist_ok=True); V=[]
    for h in sys.argv[1:] or S:
        b=f'q/o-before20/{h}.png'
        if not os.path.exists(b): cv2.imwrite(b,cv2.imread(f'w1/o/{h}.png',-1))
        A=cv2.imread(b,-1); O=go(h,A); cv2.imwrite(f'w1/o/{h}.png',O); f=440/max(A.shape[:2])
        for I in (A,O): a=I[...,3:]/255.; C=(I[...,:3]*a+np.array([200,206,212])*(1-a)).astype(np.uint8); C=cv2.resize(C,None,fx=f,fy=f,interpolation=cv2.INTER_AREA); V.append(cv2.copyMakeBorder(C,0,440-C.shape[0],0,440-C.shape[1],cv2.BORDER_CONSTANT,value=(255,255,255)))
    while len(V)%6: V.append(np.full_like(V[0],255))
    cv2.imwrite('q/tidyarm.jpg',np.vstack([np.hstack(V[i:i+6]) for i in range(0,len(V),6)]),[1,92])
