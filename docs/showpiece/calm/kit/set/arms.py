"""Her arm or hand with the piece on it, cut out of its own photo: python3 set/arms.py [keys]
   app2/public/p/<key>-arm.webp   the arm, with the soft shadow it throws      set/arms.json   where the piece is on it, its size in cm, its outline
   The outline runs through points marked by hand (shares of the photo) and holds to the photographed edge between them."""
import sys, os, json; sys.path.insert(0,'py'); sys.path.insert(0,'.')
import numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
from people import skin, grade, spread
B='baguette-bracelet'
HER=[(1.0,.203),(.97,.207),(.93,.214),(.91,.224),(.88,.254),(.84,.29),(.79,.334),(.74,.374),(.70,.408),(.65,.449),(.61,.489),(.58,.523),(.553,.553),'j',(.503,.602),(.47,.642),(.42,.712),(.37,.766),(.30,.822),(.24,.867),(.19,.902),(.155,.937),(.125,.977),(.112,1.0),
     'b',(.535,1.0),(.55,.97),(.575,.927),(.60,.887),(.625,.848),(.66,.803),(.697,.765),(.708,.745),'j',(.738,.68),(.742,.645),(.757,.595),(.78,.562),(.81,.543),(.84,.532),(.88,.517),(.93,.50),(1.0,.468),'b']
# width: of the whole photo, in cm of her body (her lips are 5 cm across, or the wrist is taken from the others)
ARM={
 **{k:dict(f=f'hi/full_{n}__her.jpg',jewel=f'cut/{k}-her-mask.png',cm=28.1,at=(.62,.645),r=(3.5,2.7),line=HER) for k,n in dict(navy=f'navy-{B}',rouge=f'rouge-{B}',pink=f'pink-{B}',amethyst=f'amethyst-{B}',noir=f'noir-{B}',crystal=f'crystal-{B}',silver=f'crystal-{B}-silver').items()},
 'kiss-knot-bangle':dict(cm=25.3,at=(.541,.6132),r=(3.8,2.7),line=[(1.0,.078),(.95,.092),(.90,.108),(.86,.130),(.80,.18),(.75,.224),(.715,.2557),(.65,.303),(.60,.35),(.55,.408),(.50,.462),(.47,.503),(.447,.535),'j',(.405,.578),(.38,.61),(.345,.655),(.30,.708),(.25,.757),(.20,.806),(.15,.85),(.10,.898),(.05,.945),(.0,.995),
   'b',(.485,1.0),(.50,.97),(.525,.927),(.55,.885),(.575,.84),(.60,.795),(.63,.738),(.647,.70),'j',(.688,.655),(.70,.612),(.72,.57),(.74,.533),(.765,.503),(.785,.487),(.82,.473),(.86,.457),(.90,.437),(.95,.412),(1.0,.388),'b']),
 'emerald-carre-bracelet':dict(cm=27.6,at=(.5957,.6024),r=(4.0,2.8),line=[(1.0,.072),(.95,.081),(.91,.1),(.882,.129),(.82,.1765),(.78,.218),(.74,.257),(.70,.297),(.65,.333),(.62,.367),(.58,.42),(.54,.472),(.508,.522),'j',(.466,.552),(.44,.587),(.40,.64),(.352,.7035),(.311,.747),(.2765,.7785),(.2325,.8205),(.188,.8655),(.149,.905),(.12,.94),(.095,.972),(.0706,1.0),
   'b',(.532,1.0),(.557,.95),(.587,.90),(.613,.85),(.643,.80),(.667,.75),(.689,.70),(.70,.68),'j',(.728,.64),(.742,.595),(.765,.545),(.79,.507),(.815,.477),(.835,.463),(.87,.452),(.91,.432),(.95,.412),(1.0,.386),'b']),
}
def of(x0,y0,w,h,W,H,pts): return [p if isinstance(p,str) else (round(x0+p[0]/W*w,4),round(y0+p[1]/H*h,4)) for p in pts]
ARM.update({
 'prism-riviere-bracelet':dict(cm=21.5,at=(.6055,.6854),r=(3.6,3.0),line=[(1.0,.150),(.96,.152),(.925,.163),(.89,.182),(.85,.205),(.80,.247),(.76,.287),(.72,.318),(.685,.345),(.655,.38),(.625,.425),(.603,.47),(.575,.515),(.55,.553),(.527,.588),'j',(.46,.645),(.44,.668),(.412,.70),(.388,.737),(.358,.782),(.322,.831),(.277,.887),(.234,.947),(.196,1.0),
   'b',(.605,1.0),(.622,.945),(.64,.895),(.658,.85),(.682,.80),(.705,.78),'j',(.745,.70),(.765,.665),(.79,.625),(.815,.59),(.845,.562),(.89,.55),(.95,.54),(1.0,.531),'b']),
 'molten-panel-bracelet':dict(cm=27.5,at=(.466,.5758),r=(3.15,2.8),line=[(.028,1.0),(.06,.965),(.10,.918),(.15,.868),(.20,.803),(.25,.722),(.285,.665),(.315,.61),(.334,.548),(.347,.5186),(.3556,.506),'j',(.4,.468),(.413,.455),(.432,.405),(.45,.35),(.467,.305),(.49,.27),(.52,.232),(.542,.195),(.565,.15),(.583,.105),(.598,.078),(.61,.077),(.625,.098),(.631,.122),(.622,.153),(.645,.142),(.68,.118),(.72,.092),(.76,.066),(.795,.043),(.82,.037),(.836,.046),(.832,.066),(.805,.089),(.765,.117),(.73,.15),(.70,.183),(.678,.21),(.715,.193),(.75,.17),(.79,.147),(.83,.129),(.865,.121),(.88,.131),(.875,.148),(.84,.174),(.80,.205),(.765,.237),(.732,.27),(.76,.258),(.80,.228),(.85,.186),(.89,.156),(.918,.148),(.932,.16),(.922,.18),(.885,.213),(.845,.25),(.81,.29),(.775,.345),(.81,.33),(.85,.295),(.895,.258),(.935,.231),(.957,.234),(.963,.248),(.945,.273),(.905,.306),(.865,.345),(.83,.385),(.79,.434),(.75,.47),(.70,.51),(.655,.543),(.61,.572),(.572,.592),'j',(.5415,.652),(.5334,.672),(.523,.69),(.505,.735),(.485,.79),(.462,.85),(.443,.905),(.425,.955),(.405,1.0),'b']),
 'triple-coil-wrap-bangle':dict(cm=50,at=(.459,.4065),r=(3.7,2.9),line=of(.15,.10,.70,.70,1150,1432,[(145,1330),(108,1240),(100,1190),(108,1140),(135,1078),(170,1015),(230,950),(290,862),(345,765),(385,690),(410,632),'j',(468,535),(490,490),(512,447),(530,395),(545,345),(570,288),(585,240),(600,215),(612,190),(626,160),(637,127),(647,124),(657,143),(667,170),(666,197),(690,172),(720,145),(760,115),(800,83),(832,65),(851,68),(851,92),(825,118),(790,143),(757,180),(725,222),(708,250),(740,232),(780,203),(830,175),(880,155),(918,151),(932,163),(922,182),(885,203),(845,228),(800,265),(752,312),(790,292),(840,260),(890,232),(930,219),(955,219),(958,236),(935,258),(895,282),(845,320),(800,360),(776,384),(810,366),(850,340),(890,315),(925,300),(946,300),(948,316),(925,338),(885,372),(850,404),(815,436),(770,480),(720,524),(670,562),(625,597),(604,625),'j',(575,722),(556,780),(535,852),(505,937),(470,1032),(435,1120),(395,1200),(345,1275),(315,1325),(294,1372),(255,1391),(205,1374),(165,1352),(145,1330)])),
 'lilac-papillon-ring':dict(cm=31,at=(.4845,.498),r=(1.9,1.8),line=[(.712,1.0),(.705,.965),(.695,.935),(.682,.90),(.667,.872),(.64,.848),(.60,.824),(.56,.797),(.52,.765),(.485,.725),(.45,.69),(.41,.658),(.37,.632),(.33,.611),(.29,.592),(.272,.575),(.278,.557),(.30,.553),(.335,.561),(.38,.579),(.42,.602),(.456,.622),(.44,.603),(.41,.578),(.37,.55),(.335,.523),(.295,.498),(.258,.482),(.242,.46),(.25,.444),(.28,.443),(.32,.456),(.365,.479),(.41,.505),(.457,.53),'j',(.448,.49),(.42,.485),(.38,.47),(.34,.45),(.30,.434),(.267,.417),(.258,.40),(.272,.386),(.30,.383),(.34,.388),(.385,.40),(.43,.423),(.478,.449),'j',(.50,.455),(.47,.427),(.435,.40),(.40,.374),(.365,.356),(.34,.342),(.342,.323),(.37,.318),(.41,.326),(.45,.345),(.49,.37),(.53,.399),(.568,.423),(.60,.437),(.582,.41),(.577,.388),(.585,.363),(.602,.368),(.62,.395),(.64,.428),(.662,.46),(.69,.493),(.715,.535),(.74,.58),(.765,.62),(.79,.655),(.815,.70),(.845,.76),(.873,.82),(.90,.88),(.925,.94),(.95,1.0),'b']),
 'chevron-whisper-ring':dict(cm=25.5,at=(.5547,.5762),r=(1.7,1.4),line=of(0,.40,1,.60,1150,924,[(155,924),(198,850),(232,770),(268,695),(303,642),(338,603),(350,560),(365,508),(383,445),(405,398),(430,362),(455,318),(472,272),(492,236),(499,195),(516,152),(530,147),(541,170),(556,195),(561,225),(556,262),(545,287),(575,268),'j',(640,203),(680,160),(730,120),(780,84),(828,60),(858,57),(868,70),(862,93),(838,121),(800,146),(765,184),(730,226),(700,262),'j',(655,330),(690,296),(740,250),(790,215),(850,180),(910,145),(948,127),(968,134),(964,156),(932,184),(880,215),(840,246),(800,290),(760,340),(724,386),(770,363),(820,320),(870,285),(930,250),(972,235),(991,243),(985,268),(950,298),(905,326),(870,360),(830,400),(790,450),(766,490),(800,485),(850,450),(900,415),(948,392),(978,385),(988,397),(976,419),(932,445),(890,480),(850,520),(805,560),(770,603),(710,658),(650,700),(590,735),(543,762),(512,788),(490,830),(472,878),(458,924),'b'])),
})
# In the shop's portraits she holds her arm out to the camera, so it looks up to a third larger than she is. How much smaller it must be for her wrist to have a natural breadth (5 to 5.8 cm) beside her face,
# and where her hand is in the picture, for the hand to have its natural size. The pieces were set at their stated size on that arm before: set/true.py (slim bracelets), plates.py (Molten), coil.py (Triple Coil), ring.py (both rings).
TRUE={**{k:.718 for k in ('navy','rouge','pink','amethyst','noir','crystal','silver')},'kiss-knot-bangle':.736,'emerald-carre-bracelet':.635,'prism-riviere-bracelet':.78,'molten-panel-bracelet':1.,'triple-coil-wrap-bangle':1.,'lilac-papillon-ring':.97,'chevron-whisper-ring':.97}
def path(I,pts,pull=6):
    """the photographed edge between two marked points, never further than `pull` dots from the straight line between them"""
    h,w=I.shape[:2]; G=cv2.bilateralFilter(I,7,28,5); out=[]
    for a,b in zip(pts[:-1],pts[1:]):
        if a==b: continue
        (ax,ay),(bx,by)=a,b; n=np.array([-(by-ay),bx-ax],np.float32); L=float(np.hypot(*n)); c=None; q=24
        x0,x1,y0,y1=max(0,min(ax,bx)-q),min(w,max(ax,bx)+q),max(0,min(ay,by)-q),min(h,max(ay,by)+q)
        try:
            S=cv2.segmentation.IntelligentScissorsMB(); S.setEdgeFeatureCannyParameters(14,46); S.setGradientMagnitudeMaxLimit(120); S.setWeights(.38,.24,.38); S.applyImage(np.ascontiguousarray(G[y0:y1,x0:x1])); S.buildMap((ax-x0,ay-y0))
            c=np.asarray(S.getContour((bx-x0,by-y0))).reshape(-1,2).astype(np.float32)+np.array([x0,y0],np.float32)
            if np.abs(((c-np.array([ax,ay]))@n)/L).max()>pull or len(c)>1.7*L+8: c=None
        except cv2.error: c=None
        out.append(np.linspace(a,b,max(2,int(L/2))).astype(np.float32) if c is None else c)
    return np.vstack(out)
def snap(I,p,r=5):
    """a marked point moved onto the strongest edge beside it"""
    h,w=I.shape[:2]; x,y=p
    if x<=1 or y<=1 or x>=w-2 or y>=h-2: return int(np.clip(x,0,w-1)),int(np.clip(y,0,h-1))
    x,y=int(x),int(y); g=snap.g[max(0,y-r):y+r+1,max(0,x-r):x+r+1]; yy,xx=np.mgrid[max(0,y-r):max(0,y-r)+g.shape[0],max(0,x-r):max(0,x-r)+g.shape[1]]
    v=g-1.1*np.hypot(yy-y,xx-x); k=np.unravel_index(v.argmax(),v.shape); return int(xx[k]),int(yy[k])
def smooth(c,s=4):
    k=[nd.gaussian_filter1d(c[:,i],s,mode='nearest') for i in (0,1)]; q=np.stack(k,1); q[0],q[-1]=c[0],c[-1]; return q
def make(k):
    from people import FAM
    q=ARM[k]; f=q.get('f') or f'hi/full_{k}-worn.jpg'; true=f'hi/true_{k}.jpg'; f=true if os.path.exists(true) else f; im=Image.open(f).convert('RGB'); top=min(1.,48*q['cm']/im.width); im=im.resize((round(im.width*top),round(im.height*top)),Image.LANCZOS) if top<1 else im
    w,h=im.size; I=np.asarray(im); u=cv2.cvtColor(I,cv2.COLOR_RGB2LAB).astype(np.float32); u=cv2.GaussianBlur(u,(0,0),1.4); snap.g=np.sqrt(sum(cv2.Sobel(u[...,c],cv2.CV_32F,1,0)**2+cv2.Sobel(u[...,c],cv2.CV_32F,0,1)**2 for c in range(3)))
    parts=[[]]
    for p in q['line']: parts.append([]) if isinstance(p,str) else parts[-1].append(snap(I,(p[0]*w,p[1]*h)))
    M=np.zeros((h*2,w*2),np.uint8); line=np.vstack([smooth(path(I,p)) for p in parts if len(p)>1]); cv2.fillPoly(M,[np.round(line*2).astype(np.int32)],255); m=cv2.resize(M,(w,h),interpolation=cv2.INTER_AREA).astype(np.float32)/255
    m=cv2.GaussianBlur(m,(0,0),1.1); m=np.clip((m-.42)/.5,0,1)                                 # a dot inside the edge, and soft
    j=np.zeros((h,w),np.float32); g=f'cut/{k}-true-mask.png' if os.path.exists(f'cut/{k}-true-mask.png') else q.get('jewel') or f'cut/{k}-mask.png'
    if os.path.exists(g): j=np.asarray(Image.open(g).convert('L').resize((w,h),Image.LANCZOS)).astype(np.float32)/255
    if os.environ.get('SEE'):
        v=I.copy(); cv2.polylines(v,[np.round(line).astype(np.int32)],False,(0,255,255),1,cv2.LINE_AA); [cv2.circle(v,(int(x),int(y)),3,(255,0,255),1) for p in parts for x,y in p]; Image.fromarray(v).save(f'out/line-{k}.png')
    F=I.astype(np.float32)/255
    if k=='pink':
        from mauve import rose
        z=cv2.GaussianBlur(cv2.dilate(j,np.ones((5,5))),(0,0),1.5)[...,None]; F=F*(1-z)+(rose(F*255)/255)*z
    t=json.load(open('skin-to.json')) if os.path.exists('skin-to.json') else [float(np.median([v[c] for v in json.load(open('skin.json')).values()])) for c in range(3)]
    G=grade(F,skin(F,m),t)
    d=nd.distance_transform_edt(m>.5); inner=spread(G,((d>3.5)&(d<11)&(j<.05)).astype(np.float32),(2.5,6,16),10); e=(np.clip((4-d)/2.2,0,1)*(1-np.clip(j*3,0,1)))[...,None]; G=G*(1-e)+(G*.35+inner*.65)*e   # the last dots have the skin's own colour, not the slip's
    a=np.maximum(m,np.clip((j-.25)/.6,0,1)); z=w/(q['cm']*TRUE[k])                                 # z: dots to a centimetre
    A=a
    def cast(r,dx,dy,k): return cv2.warpAffine(cv2.GaussianBlur(A,(0,0),r*z),np.float32([[1,0,dx*z],[0,1,dy*z]]),(w,h),borderMode=cv2.BORDER_REPLICATE)*k
    s=1-(1-cast(.12,.05,.10,.46))*(1-cast(.62,.28,.55,.44)); ink=np.array([.17,.065,.03],np.float32)
    out=a+s*(1-a); C=(G*a[...,None]+ink*(s*(1-a))[...,None])/np.maximum(out,1e-4)[...,None]
    ys,xs=np.where(out>.012); x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
    o=Image.fromarray((np.dstack([C,out])*255).round().clip(0,255).astype(np.uint8)[y0:y1,x0:x1],'RGBA'); p=f'app2/public/p/{k}-arm.webp'; o.save(p,'WEBP',quality=80,alpha_quality=80,method=6)
    # the outline, simplified, in cm from the piece
    c=max(cv2.findContours((a>.5).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)[0],key=len)[:,0,:]; c=cv2.approxPolyDP(c,.12*z,True)[:,0,:].astype(np.float32); K=np.array([q['at'][0]*w,q['at'][1]*h])
    b=.25*z; cut=[int(x<=b or y<=1 or x>=w-1-b or y>=h-1-b) for x,y in c]
    return k,dict(src=f'p/{k}-arm.webp',w=round((x1-x0)/z,2),ar=round((y1-y0)/(x1-x0),4),at=[round(float((K[0]-x0)/(x1-x0)),4),round(float((K[1]-y0)/(y1-y0)),4)],r=[round(v*TRUE[k],2) for v in q['r']],line=[[round(float(v),2) for v in (p-K)/z]+[e] for p,e in zip(c,cut)],turn=q.get('turn',0),kb=os.path.getsize(p)//1024)
if __name__=='__main__':
    from concurrent.futures import ProcessPoolExecutor
    D=json.load(open('set/arms.json')) if os.path.exists('set/arms.json') else {}
    with ProcessPoolExecutor(3) as ex:
        for k,d in ex.map(make,sys.argv[1:] or list(ARM)): D[k]=d; print(k,d['kb'],'KB',d['w'],'cm',len(d['line']),'points')
    for k,f in (('lilac-papillon-ring',('left','short')),('chevron-whisper-ring',('short',))): D.get(k,{}).update({x:True for x in f})   # her left hand; hardly more than the hand
    json.dump(D,open('set/arms.json','w'))
