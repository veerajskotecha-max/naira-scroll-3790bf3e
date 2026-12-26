import json, sys
sys.path.insert(0, 'py')
from PIL import Image, ImageDraw
d = [p for p in json.load(open('app2/src/colour.json')) if p.get('photos')]
pics = []
for p in d:
    if p['key'] in ('rouge', 'pink', 'amethyst', 'noir', 'crystal'): continue
    for q in p['photos']:
        if q['of'] == 'worn': continue
        im = Image.open('app2/public/' + q['src']).convert('RGB')
        im = im.resize((290, round(290 * im.height / im.width)))
        dr = ImageDraw.Draw(im)
        for i in range(1, 10): dr.line([(29 * i, 0), (29 * i, 6 if i != 5 else 14)], fill=(255, 0, 0))
        dr.text((4, 14), p['key'][:20] + ' ' + q['of'], fill=(200, 0, 0))
        pics.append(im)
cols = 8
h = max(i.height for i in pics)
s = Image.new('RGB', (cols * 294, ((len(pics) + cols - 1) // cols) * (h + 4)), 'white')
for i, im in enumerate(pics): s.paste(im, ((i % cols) * 294, (i // cols) * (h + 4)))
s.save('r6/stills.jpg', quality=88)
print(s.size)
