"""All that lies on her one photograph, packed: PYTHONPATH=py python3 on/pack.py -> app3/public/p/wear-*.webp, app3/src/lay.json {handle or handle~Colour or handle/ear: {src, at:[x,y,w,h cm], turn, flip}}"""
import cv2,json,os,glob,sys,numpy as np; sys.path[:0]=['on']
P='app3/public/p/'; K=50.; L={}; rd=lambda f:cv2.imread(f,-1); j=lambda f:json.load(open(f))
M={p['handle']:p for p in j('app3/src/more.json')}; [M[p['handle']].setdefault('place',p['place']) for p in j('app3/src/calm.json') if p.get('handle') in M]; W=j('app3/src/worn.json')
def save(name,I,q): cv2.imwrite(P+name,I,[cv2.IMWRITE_WEBP_QUALITY,q]); print(name,I.shape,os.path.getsize(P+name)//1024,'KB')
save('wear-her.webp',rd('on/her.png')[...,:3],88)
H=rd('on/hand.png'); ys,xs=np.where(H[...,3]>1); x0,y0,x1,y1=xs.min(),ys.min(),xs.max()+1,ys.max()+1; save('wear-hand.webp',H[y0:y1,x0:x1],90); L['/hand']={'src':'p/wear-hand.webp','at':[round(v/K,3) for v in (x0,y0,x1-x0,y1-y0)]}; L['/her']={'src':'p/wear-her.webp','at':[0,0,28.02,35.04]}
def sheet(name,items,cols,q=90,K=50.):
    """items: [(key, folder/file)] laid out on one sheet, each in a cell of its own size"""
    I=[(k,rd(f'on/{f}.png'),j(f'on/{f}.json')['at']) for k,f in items]; g=6; rows=[I[a:a+cols] for a in range(0,len(I),cols)]; hs=[max(i.shape[0] for _,i,_ in r)+g for r in rows]; w=max(sum(i.shape[1]+g for _,i,_ in r) for r in rows); S=np.zeros((sum(hs),w,4),np.uint8); y=0
    for r,h in zip(rows,hs):
        x=0
        for k,i,at in r: a,b=i.shape[:2]; S[y:y+a,x:x+b]=i; L[k]={'src':f'p/{name}#'+','.join(f'{v:.6g}' for v in (x/w,y/S.shape[0],b/w,a/S.shape[0])),'at':[round(v/K,3) for v in (at[0],at[1],b,a)]}; x+=b+g
        y+=h
    save(name,S,q)
names=lambda d:sorted(os.path.basename(f)[:-4] for f in glob.glob(f'on/{d}/*.png'))
order={h:i for i,h in enumerate(j('q/toporder.json'))} if os.path.exists('q/toporder.json') else {}
fam=lambda n:(order.get(n.split('~')[0],999),n.split('~')[0],n)
N=sorted([n for n in names('nk') if n.split('~')[0] in M],key=fam); G=[]; 
for n in N: # a necklace with its other colours in one file; the others two and two
    b=n.split('~')[0]
    if G and G[-1][0].split('~')[0]==b: G[-1].append(n)
    elif G and len(G[-1])==1 and '~' not in n and not any(x.startswith(n+'~') for x in N) and not any(x.startswith(G[-1][0]+'~') for x in N): G[-1].append(n)
    else: G.append([n])
for i,g in enumerate(G): sheet(f'wear-n{i:02d}.webp',[(n,'nk/'+n) for n in g],2)
B=sorted([n for n in names('w') if n.split('~')[0] in M],key=fam); n_=8
for i in range(0,len(B),n_): sheet(f'wear-w{i//n_:02d}.webp',[(n,'w/'+n) for n in B[i:i+n_]],4)
R=sorted([n for n in names('rg') if n.split('~')[0] in M],key=fam)
for i in range(0,len(R),24): sheet(f'wear-r{i//24}.webp',[(n,'rg/'+n) for n in R[i:i+24]],8)
# the earrings, 100 dots a cm (on/studio.py, on/touch.py); the first word of a set's earrings is handle/ear
Q=sorted([n for n in (os.path.basename(f)[:-5] for f in glob.glob('on/er/*.json')) if '+' not in n and n.split('~')[0] in M],key=fam); own_=lambda n:n if M[n.split('~')[0]].get('place')=='ear' else n+'/ear'
for i in range(0,len(Q),12): sheet(f'wear-e{i//12}.webp',[(own_(n),'er/'+n) for n in sorted(Q[i:i+12],key=lambda n:-j(f'on/er/{n}.json')['size'][1])],6,q=88,K=100.)
json.dump(L,open('app3/src/lay.json','w'),separators=(',',':'),ensure_ascii=False)
miss=[h for h in M if h not in L]; print(len(L),'places |',len(G),'necklace files | without:',miss,'| flipped',[k for k,v in L.items() if v.get('flip')],'| sets',[k for k in L if k.endswith('/ear')]); print('colours without a picture',[f'{h}~{c}' for h,v in W.items() for c in v if f'{h}~{c}' not in L])
