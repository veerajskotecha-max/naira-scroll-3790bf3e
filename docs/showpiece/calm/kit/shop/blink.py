"""python3 ship/blink.py <film folder>...  how much each picture differs from the one before and from the last one, in the part of the screen above the fold"""
import sys,glob,os
import numpy as np, cv2
for d in sys.argv[1:]:
    fs=sorted(glob.glob(d+'/*.png')); app=int(open(d+'/app.txt').read() or 0); ims=[cv2.imread(f).astype(np.int16) for f in fs]
    if not ims: print(d,'nothing'); continue
    h=min(i.shape[0] for i in ims); w=min(i.shape[1] for i in ims); ims=[i[:h,:w] for i in ims]; last=ims[-1]; print(os.path.basename(d),'app at',app)
    row=[]
    for k,(f,i) in enumerate(zip(fs,ims)):
        t=int(f.split('-')[-1][:-4]); a=(np.abs(i-ims[k-1]).max(2)>24).mean()*100 if k else 100; z=(np.abs(i-last).max(2)>24).mean()*100; row.append((t,round(a,1),round(z,1)))
    # a blink: farther from the end than the picture before it
    for k,(t,a,z) in enumerate(row): print('  ',str(t).rjust(5),'changed',str(a).rjust(5)+'%','to go',str(z).rjust(5)+'%','<-- further away than before' if k and z>row[k-1][2]+1.5 else '')
