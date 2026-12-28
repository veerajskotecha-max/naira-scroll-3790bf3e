"""The picture that stands on the ruler, with a grid in millimetres as the page scales it now.  PYTHONPATH=py:q python3 q/rulegrid.py <out> <per row> <width of a panel> <handle[=cm to try]> ..."""
import sys,re,cv2,numpy as np,six
M=six.merged(); out,per,W=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); L=[]
for a in sys.argv[4:]:
    h,_,cm=a.partition('='); p=M[h]; r=p['real']; w=r.get('of') or p['whole']; im=six.pic(w['src']); im=im if isinstance(im,np.ndarray) else np.array(im.convert('RGB'))[...,::-1]
    im=im[...,:3].copy(); H,B=im.shape[:2]; x,y,b=w.get('box') or (0,0,1); x0,y0,bw=x*B,y*B,b*B; bh=min(w['ar']*bw,H-y0) if w.get('of') or r.get('of') else H-y0
    if w.get('box') and not r.get('of'): bh=min(bw*w['ar'],H-y0)
    c=im[int(y0):int(y0+bh),int(x0):int(x0+bw)]; c=cv2.resize(c,(W,round(c.shape[0]*W/c.shape[1])),interpolation=cv2.INTER_AREA); cm=float(cm) if cm else r['cm']; mm=W/cm/10
    for i in range(int(cm*10)+1):
        X=round(i*mm); t=(0,0,255) if i%10==0 else (150,150,255) if i%5==0 else None
        if t and X<W: cv2.line(c,(X,0),(X,c.shape[0]),t,1)
        if i%5==0: cv2.putText(c,str(i),(X+1,10),0,.36,(200,0,0),1)
    for i in range(int(c.shape[0]/mm)+1):
        Y=round(i*mm); t=(0,0,255) if i%10==0 else (150,150,255) if i%5==0 else None
        if t and Y<c.shape[0]: cv2.line(c,(0,Y),(W,Y),t,1)
        if i%5==0: cv2.putText(c,str(i),(1,Y+11),0,.36,(200,0,0),1)
    cv2.rectangle(c,(0,c.shape[0]-15),(W,c.shape[0]),(255,255,255),-1); cv2.putText(c,f'{h} {cm}cm | '+re.sub('[^ -~]',' ',' '.join(r['say']))[:70],(2,c.shape[0]-4),0,.36,(0,0,0),1); L.append(c)
R=[]
for i in range(0,len(L),per):
    g=L[i:i+per]; m=max(x.shape[0] for x in g); g=[np.vstack([x,np.full((m-x.shape[0],W,3),255,np.uint8)]) for x in g]+[np.full((m,W,3),255,np.uint8)]*(per-len(g)); R.append(np.hstack([np.hstack([x,np.full((m,8,3),255,np.uint8)]) for x in g]))
cv2.imwrite(out,np.vstack(R)); print(out,np.vstack(R).shape)
