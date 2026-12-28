"""The pictures as they are in the build's folder, near.  PYTHONPATH=py:q python3 q/wholesee.py <out> <per row> <width> <handle[:close|whole|jewel|<index of photos>][@x0,y0,x1,y1 in thousandths of its width]> ..."""
import sys,cv2,numpy as np,six
M=six.merged(); out,per,W=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); L=[]
for a in sys.argv[4:]:
    b,_,z=a.partition('@'); h,_,k=b.partition(':'); p=M[h]; k=k or 'whole'
    s=p['whole']['src'] if k=='whole' else p['jewel']['src'] if k=='jewel' else next(q['src'] for q in p['photos'] if q.get('of')=='close') if k=='close' else p['photos'][int(k)]['src']
    im=six.pic(s); im=im if isinstance(im,np.ndarray) else np.array(im.convert('RGBA'))
    if im.shape[2]==4: f=im.astype(np.float32); al=f[...,3:]/255; im=(f[...,:3]*al+255*(1-al)).round().astype(np.uint8)
    im=im[...,:3]; B=im.shape[1]
    if z: x0,y0,x1,y1=[float(v)*B/1000 for v in z.split(',')]; im=im[int(y0):int(y1),int(x0):int(x1)]
    im=cv2.resize(im,(W,round(im.shape[0]*W/im.shape[1])),interpolation=cv2.INTER_AREA if im.shape[1]>W else cv2.INTER_CUBIC); im=np.vstack([np.full((16,W,3),225,np.uint8),im]); cv2.putText(im,a,(3,12),0,.4,(0,0,200),1,cv2.LINE_AA); L.append(im)
R=[]
for i in range(0,len(L),per):
    g=L[i:i+per]; m=max(x.shape[0] for x in g); g=[np.vstack([x,np.full((m-x.shape[0],W,3),255,np.uint8)]) for x in g]+[np.full((m,W,3),255,np.uint8)]*(per-len(g)); R.append(np.hstack([np.hstack([x,np.full((m,6,3),200,np.uint8)]) for x in g]))
cv2.imwrite(out,np.vstack(R),[1,92]); print(out,np.vstack(R).shape)
