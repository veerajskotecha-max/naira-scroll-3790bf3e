# How much of the grid shown is bare ground, frame by frame.   python3 empty.py <label> [out.png]
import sys, glob, os
from PIL import Image, ImageDraw
label = sys.argv[1]; files = sorted(glob.glob(f'film/{label}/*.jpg')); rows = []
def bare(im):
    # The two columns, below the header and above the foot: a band of 40px is bare when its pixels are all one pale colour.
    im = im.convert('L'); n = e = 0
    for x0, x1 in ((20, 180), (210, 370)):
        for y in range(160, 800, 40):
            px = im.crop((x0, y, x1, y + 40)).getextrema(); n += 1; e += (px[1] - px[0] < 14)
    return e / n
last = 0; worst = []
for f in files:
    ms = int(os.path.basename(f)[:-4]); im = Image.open(f); s = bare(im); rows.append((ms, s)); worst.append((s, ms, f))
t = sum((b[0] - a[0]) for a, b in zip(rows, rows[1:]) if a[1] > 0.34 and a[0] > 1300)
print(label, 'frames', len(rows), '| ms with over a third of the grid bare (after 1.3 s):', t, '| worst', [(round(s, 2), ms) for s, ms, _ in sorted(worst, reverse=True) if ms > 1300][:4])
if len(sys.argv) > 2:
    late = [r for r in worst if r[1] > 1300]; step = max(1, len(late) // 14); pick = late[::step][:14]
    sh = Image.new('RGB', (205 * 7, 446 * ((len(pick) + 6) // 7)), 'white'); d = ImageDraw.Draw(sh)
    for i, (s, ms, f) in enumerate(pick):
        x, y = (i % 7) * 205, (i // 7) * 446; sh.paste(Image.open(f).resize((195, 422)), (x, y + 18)); d.text((x + 4, y + 3), f'{ms} ms  bare {s:.2f}', fill='black')
    sh.save(sys.argv[2])
