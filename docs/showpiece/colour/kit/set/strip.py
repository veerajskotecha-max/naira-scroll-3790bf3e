"""python3 set/strip.py <prefix> <out.jpg> [columns] [width] : the pictures of one run on one sheet"""
import sys, glob
from PIL import Image
pre, out = sys.argv[1:3]; n = int(sys.argv[3]) if len(sys.argv) > 3 else 8; W = int(sys.argv[4]) if len(sys.argv) > 4 else 300
F = sorted(f for f in glob.glob(pre + '-*.jpg') if f != out)
ims = [Image.open(f).convert('RGB') for f in F]; ims = [i.resize((W, round(i.height * W / i.width)), Image.LANCZOS) for i in ims]
S = Image.new('RGB', (n * (W + 6), ((len(ims) + n - 1) // n) * (ims[0].height + 6)), '#777')
for i, m in enumerate(ims): S.paste(m, ((i % n) * (W + 6), (i // n) * (ims[0].height + 6)))
S.save(out, quality=88); print(len(ims), S.size)
