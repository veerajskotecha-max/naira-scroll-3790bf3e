# First screens, today's above the new one.   python3 tops.py <out.png> <dir:slug> ...
import sys
from PIL import Image, ImageDraw
out, items = sys.argv[1], sys.argv[2:]
first = Image.open('{0}/{1}-now-top.jpg'.format(*items[0].split(':'))); k = 0.62 if first.width < 600 else 0.34
w, h = int(first.width * k), int(first.height * k)
s = Image.new('RGB', ((w + 10) * len(items), (h + 16) * 2), 'white'); d = ImageDraw.Draw(s)
for i, it in enumerate(items):
    folder, slug = it.split(':')
    for j, side in enumerate(('now', 'new')):
        s.paste(Image.open(f'{folder}/{slug}-{side}-top.jpg').convert('RGB').resize((w, h)), (i * (w + 10), j * (h + 16) + 14)); d.text((i * (w + 10) + 2, j * (h + 16) + 1), f'{slug} {side}', fill='black')
s.save(out); print(s.size)
