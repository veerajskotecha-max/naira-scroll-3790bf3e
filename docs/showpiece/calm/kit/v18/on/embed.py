import sys,os; sys.path[:0]=['on','q','../models','../all']
from fix import frame; import sam
for k in open('on/keys.txt').read().split():
    n='fx-'+k.replace(':','-')
    if os.path.exists(f'../models/emb/{n}.npz'): continue
    try: X,T,_=frame(k,1.4); sam.embed(n,X,3); print(k,X.shape,T.shape,flush=True)
    except Exception as e: print('!!',k,repr(e)[:200],flush=True)
print('all done')
