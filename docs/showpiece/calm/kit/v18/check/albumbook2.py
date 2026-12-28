"""PYTHONPATH=py:q python3 q/albumbook2.py <folder of q/album.cjs>

The pictures of all pieces as one numbered book: <folder>/book.html, and album.json {number: handle}."""
import glob
import html
import json
import os
import sys

import cv2
import six

D = sys.argv[1]
KINDS = ['Earrings', 'Necklaces', 'Bracelets', 'Rings']
W, H = 720, 1486
SKIP = ('Close to life', 'round the throat', 'Shown a little', 'A little smaller')

R = []
for f in sorted(glob.glob(D + '/p?.json')):
    R.extend(json.load(open(f)))
M = six.merged()
O = {h: i for i, h in enumerate(json.load(open('../all/order.json')))}
R.sort(key=lambda r: (KINDS.index(r['back']), O[r['k']]))
os.makedirs(D + '/b', exist_ok=True)


def words(r):
    s = [x for x in r['say'] if not x.startswith(SKIP)]
    t = (s[0] if s else 'No size stated in the shop.').replace('\u2060', '')
    i = t.find('. ')
    return t[:i + 1] if i > 0 else t


def cell(n, r):
    k = r['k']
    p = M[k]
    o = cv2.imread(f'{D}/{k}-on.jpg')[:708]
    o = cv2.resize(o, (540, round(o.shape[0] * 540 / o.shape[1])), interpolation=cv2.INTER_AREA)
    cv2.imwrite(f'{D}/b/{k}-on.jpg', o, [1, 72])
    if r['ruler']:
        cv2.imwrite(f'{D}/b/{k}-size.jpg', cv2.imread(f'{D}/{k}-size.jpg'), [1, 80])
        s = f'<img class="z" src="b/{k}-size.jpg">'
    elif k == 'triple-dawn-cuff':
        s = '<i class="z">The shop states no size for it</i>'
    else:
        s = '<i class="z">No studio photograph in the shop</i>'
    st = ' · sold out' if p.get('out') else ' · pre-order' if p.get('pre') else ''
    return (f'<div class="c"><p><b>{n}</b> {html.escape(r["name"])}'
            f'<small>{html.escape(words(r))}{st}</small></p>'
            f'<img class="o" src="b/{k}-on.jpg">{s}</div>')


P, J, n = [], {}, 0
for kind in KINDS:
    L = [r for r in R if r['back'] == kind]
    first = n + 1
    for a in range(0, len(L), 4):
        c = ''
        for r in L[a:a + 4]:
            n += 1
            J[n] = r['k']
            c += cell(n, r)
        P.append(f'<section><h2>{kind}<em>{first} to {first + len(L) - 1}</em></h2><div class="g">{c}</div></section>')
HOW = 'Each one on her at its true size, then on a ruler. If something looks off, send me its number.'
P[0] = P[0].replace('<section>', '<section class="one"><h1>All 222 pieces, as the trial shows them</h1>'
                    f'<p class="how">{HOW}</p>', 1)

CSS = f'''
@font-face{{font-family:Jost;font-weight:400;src:url(../../app3/public/fonts/Jost-400.woff2)}}
@font-face{{font-family:Jost;font-weight:500;src:url(../../app3/public/fonts/Jost-500.woff2)}}
@page{{size:{W}px {H}px;margin:0}}
*{{box-sizing:border-box}}
body{{margin:0;font:400 19px/25px Jost,sans-serif;color:#1a1614;background:#fff}}
section{{width:{W}px;height:{H}px;padding:22px 24px 0;break-after:page;overflow:hidden}}
section:last-child{{break-after:auto}}
h1{{margin:0;font:500 27px/34px Jost}}
h2{{margin:0 0 12px;font:500 21px/28px Jost;display:flex;justify-content:space-between}}
h2 em{{font-style:normal;font-weight:400;color:#6b645d}}
.how{{margin:0 0 6px;font-size:17px;line-height:24px;color:#6b645d}}
.g{{display:grid;grid-template-columns:1fr 1fr;gap:12px 24px}}
.c{{height:700px;display:flex;flex-direction:column}}
.c p{{margin:0 0 6px;height:92px;overflow:hidden;flex:none}}
.c b{{font-weight:500;display:inline-block;min-width:26px;margin-right:4px;padding:0 6px;background:#1a1614;color:#fff;text-align:center}}
.c small{{display:block;font-size:16px;line-height:21px;color:#6b645d}}
.o{{display:block;width:100%;height:386px;object-fit:cover;object-position:50% 0;flex:none}}
.z{{display:block;width:100%;height:206px;margin-top:8px;object-fit:contain;object-position:50% 50%;flex:none}}
i.z{{font-style:normal;color:#6b645d;padding:86px 0 0;text-align:center;font-size:16px}}
.one h2{{margin-bottom:6px}}
.one .c{{height:674px}}
.one .o{{height:362px}}
'''
with open(D + '/book.html', 'w') as f:
    f.write('<!doctype html><html lang="en"><head><meta charset="utf-8"><title>All 222 pieces</title><style>'
            + CSS + '</style></head><body>' + ''.join(P) + '</body></html>')
json.dump(J, open(D + '/album.json', 'w'), indent=0)
print(n, 'pieces', len(P), 'pages')
