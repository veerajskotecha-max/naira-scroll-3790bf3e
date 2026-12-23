# Contact sheet of a film: the frames where the picture really changes.   python3 sheet.py <label> <out.png> [max]
import sys, glob, os
from PIL import Image, ImageChops, ImageDraw
label, out = sys.argv[1], sys.argv[2]; cap = int(sys.argv[3]) if len(sys.argv) > 3 else 14
files = sorted(glob.glob(f'film/{label}/*.jpg')); kept = []; last = None
for f in files:
    im = Image.open(f).convert('RGB').resize((195, 422))
    if last is not None:
        d = ImageChops.difference(im, last).convert('L').point(lambda v: 255 if v > 24 else 0)
        share = sum(d.histogram()[255:]) / (195 * 422)
        if share < 0.012: continue
    kept.append((int(os.path.basename(f)[:-4]), im)); last = im
if len(kept) > cap:
    step = (len(kept) - 1) / (cap - 1); kept = [kept[round(i * step)] for i in range(cap)]
w = 205; sheet = Image.new('RGB', (w * min(7, len(kept)), 446 * ((len(kept) + 6) // 7)), 'white'); d = ImageDraw.Draw(sheet)
for i, (ms, im) in enumerate(kept):
    x, y = (i % 7) * w, (i // 7) * 446; sheet.paste(im, (x, y + 18)); d.text((x + 4, y + 3), f'{ms} ms', fill='black')
sheet.save(out); print(label, len(files), 'frames,', len(kept), 'shown:', [k[0] for k in kept])
