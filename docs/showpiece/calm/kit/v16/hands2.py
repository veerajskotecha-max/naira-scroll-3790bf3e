"""PYTHONPATH=py python3 r25/hands2.py : the true edge of her hand, read off the shop's photo, where the first cut tore it (w1/a; the old ones kept as w1/a-torn)"""
import cv2,numpy as np,os,shutil
IN={'prism-riviere-bracelet':[(640,540),(888,540),(888,635),(880,637.5),(860,644.5),(835,651.5),(810,658.5),(790,664),(770,669),(757,672),(748,681),(737,700),(727,720),(718,740),(709,760),(700,780),(690,800),(681,818),(674,834),(640,834)],
 'asscher-solitaire-ring':[(430,630),(430,654),(440,661.5),(455,672.5),(471,685.5),(472,692),(476,697),(481,696),(484,692),(490,700),(495,706),(496,712),(510,712),(525,690),(530,660),(525,642),(518,636),(521,631),(516,626.5),(507,629),(490,616),(470,603)]}
OUT={'prism-riviere-bracelet':IN['prism-riviere-bracelet'][2:-1]+[(760,834),(896,834),(896,634)]}
def poly(P,sh,s=8):
    P=np.array(P,float); x0,y0=np.floor(P.min(0)).astype(int)-4; x1,y1=np.ceil(P.max(0)).astype(int)+4; m=np.zeros(((y1-y0)*s,(x1-x0)*s),np.uint8); cv2.fillPoly(m,[np.round((P-[x0,y0])*s).astype(np.int32)],255); m=cv2.resize(m,(x1-x0,y1-y0),interpolation=cv2.INTER_AREA); M=np.zeros(sh,np.uint8); a,b=max(0,x0),max(0,y0); c,d=min(sh[1],x1),min(sh[0],y1); M[b:d,a:c]=m[b-y0:d-y0,a-x0:c-x0]; return M
os.makedirs('w1/a-torn',exist_ok=True)
for h in IN:
    o=f'w1/a-torn/{h}.png'
    if not os.path.exists(o): shutil.copy(f'w1/a/{h}.png',o)
    a=cv2.imread(o,0)
    if h in OUT: a=np.minimum(a,255-poly(OUT[h],a.shape))
    a=np.maximum(a,cv2.GaussianBlur(poly(IN[h],a.shape),(0,0),.7)); cv2.imwrite(f'w1/a/{h}.png',a)
# the chunky chain: its two outermost links whole, as they stand clear of her wrist (w1/a2)
h='bold-nocturne-bracelet'; os.makedirs('w1/a2-torn',exist_ok=True); o=f'w1/a2-torn/{h}.png'
if not os.path.exists(o): shutil.copy(f'w1/a2/{h}.png',o)
a=cv2.imread(o,0)
for P in ([(560,812),(594,812),(590,822),(592,826.5),(597,833),(600.5,842),(600.5,850),(597,857),(588,858),(583,866),(578,866),(574,860),(568,856),(560,846)],[(404,730),(396,720.5),(389,724),(386,729),(383,731.5),(379.5,730),(377,723),(376.3,711),(376.6,706),(380,701),(386,698.5),(392,697),(393,693),(397,688.5),(403,684.5),(410,682.5),(417,682),(422,683.5),(425.5,687.5),(430,700)]): a=np.maximum(a,cv2.GaussianBlur(poly(P,a.shape),(0,0),.6))
a=np.minimum(a,255-poly([(384.5,711),(388,707.5),(390,709),(390,713),(389,716.5),(391,718.5),(390.5,722),(387,720.5),(384.5,715)],a.shape)); cv2.imwrite(f'w1/a2/{h}.png',a)
