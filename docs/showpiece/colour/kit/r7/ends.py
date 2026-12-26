"""python3 r7/ends.py <lists...>: which sets still show an end of the arm above the solid foot (32 dots), have no place at all, or no poster"""
import re,sys
for f in sys.argv[1:]:
    bad=[]
    for l in open(f):
        m=re.search(r'end (\d+) over',l)
        if 'NONE' in l or 'no poster' in l or (m and int(m[1])>32): bad.append(l.strip())
    print(f,open(f).read().strip().splitlines()[-1] if open(f).read().strip() else 'empty',len(bad)); [print('  ',b) for b in bad]
