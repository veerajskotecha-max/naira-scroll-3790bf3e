"""python3 grid20.py <folder of pictures> <columns> <scale> <out.jpg>   the pictures of a folder side by side"""
import glob, sys
from PIL import Image
d, n, k, out = sys.argv[1], int(sys.argv[2]), float(sys.argv[3]), sys.argv[4]
f = sorted(glob.glob(d + '/*.png') + glob.glob(d + '/*.jpg'))
a = [Image.open(x).convert('RGB') for x in f]
w, h = round(a[0].width * k), round(a[0].height * k)
r = -(-len(a) // n)
o = Image.new('RGB', (n * (w + 8) - 8, r * (h + 8) - 8), (255, 255, 255))
for i, x in enumerate(a):
    o.paste(x.resize((w, h), Image.LANCZOS), ((i % n) * (w + 8), (i // n) * (h + 8)))
o.save(out, quality=88)
print(len(a), 'pictures', o.size)
