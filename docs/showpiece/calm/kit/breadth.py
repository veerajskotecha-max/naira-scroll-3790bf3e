"""How broad her arm is, in cm of the page, at the piece and beside it. python3 r11/breadth.py"""
import json, numpy as np, cv2
A=json.load(open('set/arms.json'))
for k,a in A.items():
    P=np.array([p[:2] for p in a['line']],np.float32); z=20; o=P.min(0)-1; q=((P-o)*z).round().astype(np.int32); wh=((P.max(0)-o+1)*z).astype(int)+1
    M=np.zeros((wh[1],wh[0]),np.uint8); cv2.fillPoly(M,[q],1); c=(-o)*z   # the piece's middle
    best=[]
    for ang in np.arange(0,180,2):                                      # the direction in which the arm is narrowest at the piece = across it
        d=np.array([np.cos(np.radians(ang)),np.sin(np.radians(ang))]); t=np.arange(-9*z,9*z); X=(c[0]+t*d[0]).round().astype(int); Y=(c[1]+t*d[1]).round().astype(int); ok=(X>=0)&(X<M.shape[1])&(Y>=0)&(Y<M.shape[0]); v=np.zeros(len(t)); v[ok]=M[Y[ok],X[ok]]
        i=9*z
        if not v[i]: continue
        a0=i
        while a0>0 and v[a0-1]: a0-=1
        b0=i
        while b0<len(v)-1 and v[b0+1]: b0+=1
        best.append(((b0-a0)/z,ang))
    w,ang=min(best); d=np.array([np.cos(np.radians(ang)),np.sin(np.radians(ang))]); n=np.array([-d[1],d[0]]); out=[]
    for s in (-6,-5,-4,-3,-2,-1,0,1,2,3,4,5,6):
        t=np.arange(-9*z,9*z); X=(c[0]+n[0]*s*z+t*d[0]).round().astype(int); Y=(c[1]+n[1]*s*z+t*d[1]).round().astype(int); ok=(X>=0)&(X<M.shape[1])&(Y>=0)&(Y<M.shape[0]); v=np.zeros(len(t)); v[ok]=M[Y[ok],X[ok]]; r=np.where(v>0)[0]
        if not len(r): out.append('-'); continue
        i=r[np.abs(r-9*z).argmin()]; a0=b0=i
        while a0>0 and v[a0-1]: a0-=1
        while b0<len(v)-1 and v[b0+1]: b0+=1
        out.append(f'{(b0-a0)/z:.1f}')
    print(f'{k:26s} photo {a["w"]:5.1f} cm wide | across at the piece {w:.1f} cm (direction {ang}) | every cm along the arm:',' '.join(out))
