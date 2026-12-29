"""All that lies on her one photograph, one small file for each piece and colour: PYTHONPATH=py:on python3 on/pack.py -> app3/public/p/w/*.webp, app3/src/lay.json {handle or handle~Colour or handle/ear: {src, at:[x,y,w,h cm]}}
(on/pack-sheets.py was the same with many on one sheet, for the link that holds only so many files.)"""
import cv2, json, os, glob, sys, re, numpy as np
P = 'app3/public/'; L = {}; rd = lambda f: cv2.imread(f, -1); j = lambda f: json.load(open(f)); os.makedirs(P+'p/w', exist_ok=True); tot = [0, 0]
M = {p['handle']: p for p in j('app3/src/more.json')}; [M[p['handle']].setdefault('place', p['place']) for p in j('app3/src/calm.json') if p.get('handle') in M]; W = j('app3/src/worn.json')
slug = lambda k: re.sub(r'[^a-z0-9]+', '-', k.replace('~', '--').lower().replace('--', '\x01')).replace('\x01', '--').strip('-') if False else re.sub(r'[^a-z0-9~/]+', '-', k.lower()).replace('~', '--').replace('/', '--')
def save(name, I, q):
    f = f'p/w/{name}.webp'; cv2.imwrite(P+f, I, [cv2.IMWRITE_WEBP_QUALITY, q]); n = os.path.getsize(P+f); tot[0] += 1; tot[1] += n; return f
def put(key, folder, name, K, q):
    I = rd(f'on/{folder}/{name}.png'); at = j(f'on/{folder}/{name}.json')['at']; a = I[..., 3]; ys, xs = np.where(a > 1); x0, y0, x1, y1 = xs.min(), ys.min(), xs.max()+1, ys.max()+1; I = I[y0:y1, x0:x1]
    L[key] = {'src': save(slug(key), I, q), 'at': [round(float(v)/K, 3) for v in (at[0]+x0, at[1]+y0, x1-x0, y1-y0)]}
L['/her'] = {'src': save('her', rd('on/her.png')[..., :3], 88), 'at': [0, 0, 28.02, 35.04]}
H = rd('on/hand.png'); ys, xs = np.where(H[..., 3] > 1); x0, y0, x1, y1 = xs.min(), ys.min(), xs.max()+1, ys.max()+1; L['/hand'] = {'src': save('her-hand', H[y0:y1, x0:x1], 90), 'at': [round(float(v)/50, 3) for v in (x0, y0, x1-x0, y1-y0)]}
names = lambda d: sorted(os.path.basename(f)[:-4] for f in glob.glob(f'on/{d}/*.png')); mine = lambda n: n.split('~')[0] in M
for n in filter(mine, names('nk')): put(n, 'nk', n, 50., 89)
for n in filter(mine, names('w')): put(n, 'w', n, 50., 90)
for n in filter(mine, names('rh')): put(n, 'rh', n, 100., 90)
for n in filter(lambda n: mine(n) and '+' not in n and os.path.exists(f'on/er/{n}.json'), names('er')): put(n if M[n.split('~')[0]].get('place') == 'ear' else n+'/ear', 'er', n, 100., 89)
json.dump(L, open('app3/src/lay.json', 'w'), separators=(',', ':'), ensure_ascii=False)
miss = [h for h in M if h not in L]; print(len(L), 'places |', tot[0], 'files', tot[1]//1024, 'KB | without:', miss, '| sets', [k for k in L if k.endswith('/ear')]); print('colours without a picture', [f'{h}~{c}' for h, v in W.items() for c in v if f'{h}~{c}' not in L])
