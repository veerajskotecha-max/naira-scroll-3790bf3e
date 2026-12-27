"""Hands whose fingers end raggedly in their own photograph: those points are marked as edges, so that the picture ends before them (dress.ts). May be run again."""
import json
F='app3/src/tryon.json'; T=json.load(open(F))
R={'riviere-of-light-bracelet':lambda x,y:x>=6.9 or(x>=6.5 and y<-9.9),'ribbon-bead-bracelet':lambda x,y:x>=7.15 and y<-2.5,'torsade-pearl-cuff':lambda x,y:x<=-9.1 and y<-4}
for h,f in R.items():
    n=0
    for p in T[h]['arm']['line']:
        if f(p[0],p[1]) and not p[2]: p[2]=1; n+=1
    print(h,n,'points marked')
json.dump(T,open(F,'w'),ensure_ascii=False,separators=(',',':'))
