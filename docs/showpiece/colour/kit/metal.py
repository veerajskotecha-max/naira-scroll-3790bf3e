import json, re
P = json.load(open('S/trial/app/src/pieces.json'))
rows = P if isinstance(P, list) else P.get('pieces', P)
rows = rows if isinstance(rows, list) else list(rows.values())
for p in rows:
    t = ' | '.join([str(p.get(k, '')) for k in ('made', 'blurb', 'about', 'coat', 'care')] + [str(d) for d in (p.get('details') or [])])
    m = sorted(set(re.findall(r'(?i)[^.|]*\b(?:stainless steel|steel|brass|alloy|copper|sterling|silver base|base metal)\b[^.|]*', t)))
    print(p['handle'], '=>', p.get('made'), '::', [x.strip()[:150] for x in m] or '-')
