"""python3 q/agree.py <folder of page words>   do the first lines of a page agree with its details? sizes, metal, colour, pair; prints what does not."""
import os,re,sys
W=sys.argv[1]; T={f[:-4]:open(W+'/'+f).read() for f in sorted(os.listdir(W)) if f.endswith('.txt')}
num=lambda s:[float(x) for x in re.findall(r'(?<![\d.])(\d+(?:\.\d+)?)',s)]
a=[];b=[];c=[];d=[]
for h,t in T.items():
    first=t.split('\nDelivery\n')[0].split('\nOffers\n')[0]; L=first.split('\n'); det=t.split('\nDetails\n')[-1].split('\nMore pieces\n')[0]
    size=[l for l in L if re.search(r'\d\s*(cm|mm)|US \d|Indian',l) and '₹' not in l]
    for l in size:
        n=[x for x in num(l.replace('3\xa0years',''))]; miss=[x for x in n if not re.search(r'(?<![\d.])'+re.escape(('%g'%x))+r'(?!\d|\.\d)',det)]
        if miss: a.append((h,l,miss,[x for x in det.split('\n') if re.search(r'\d\s*(cm|mm)',x)][:4]))
    m=next((l for l in L if re.search('coated|plated|steel|silver|brass',l,re.I)),''); mat=det.split('\nMaterial\n')[-1].split('\n')[0] if '\nMaterial\n' in det else ''
    if 'steel' in m.lower() and mat and 'steel' not in mat.lower(): b.append((h,m,mat))
    if re.search('copper|brass|alloy|925',mat,re.I): b.append((h,m,mat))
    gold=bool(re.search(r'\bgold coated',m,re.I)); rho=bool(re.search('rhodium|silver tone',first,re.I))
    if gold and re.search('rhodium',mat,re.I) and 'gold' not in mat.lower(): c.append((h,m,mat))
    if rho and not gold and re.search('gold coated|gold plated',mat,re.I) and 'rhodium' not in mat.lower(): c.append((h,m or 'silver tone',mat))
    pair='The pair' in first; one=re.search(r'single (piece|earring)|sold (as a )?singl|one ear|per piece',det,re.I)
    if pair and one: d.append((h,one.group(0)))
print('== size of the first lines not in the details',len(a)); [print(*x,sep=' | ') for x in a]
print('== metal',len(b)); [print(*x,sep=' | ') for x in b]
print('== colour',len(c)); [print(*x,sep=' | ') for x in c]
print('== pair',len(d)); [print(*x,sep=' | ') for x in d]
