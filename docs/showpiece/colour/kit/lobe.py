"""Her ear lobe, where the photo left it in the dark: brought up to the light the rest of her has, softly, so an earring has an ear to hang from.
   python3 lobe.py        works from a copy of the picture as it was (keep/), so it can be run again."""
import sys, os, json, shutil
sys.path.insert(0, 'py')
import numpy as np, cv2
from PIL import Image

NECK = json.load(open('set/necks.json'))
# how light her lobe is to be (L of Lab), and how far round the point where it is pierced it reaches, in cm: across, up, down
TO = {'pearl-legacy-necklace': (50, 1.0, 1.5, 1.0), 'pearl-crescent-pendant': (52, .95, 1.4, .9)}


def lift(k):
    want, across, up, down = TO[k]
    f, keep = f'app2/public/p/{k}-on.webp', f'keep/{k}-on.webp'
    os.makedirs('keep', exist_ok=True)
    if not os.path.exists(keep): shutil.copy(f, keep)
    a = np.asarray(Image.open(keep).convert('RGBA')).astype(np.float32) / 255
    I, A = a[..., :3].copy(), a[..., 3]
    h, w = A.shape
    s = w / NECK[k]['w']
    x, y = NECK[k]['lobe'][0] * s, NECK[k]['lobe'][1] * s
    yy, xx = np.mgrid[:h, :w].astype(np.float32)
    dy = np.where(yy < y, (yy - y) / (up * s), (yy - y) / (down * s))
    d = np.sqrt(((xx - x) / (across * s)) ** 2 + dy ** 2)
    round_ = np.clip(1.25 - d, 0, 1) ** 1.2
    L = cv2.cvtColor(I, cv2.COLOR_RGB2LAB)
    soft = cv2.GaussianBlur(L, (0, 0), 1.6)
    # skin and not hair: even in the dark it is clearly warmer than her hair
    skin = np.clip((np.hypot(soft[..., 1], soft[..., 2]) - 9) / 9, 0, 1) * np.clip((soft[..., 0] - 7) / 9, 0, 1)
    m = cv2.GaussianBlur(round_ * skin, (0, 0), 2.2)
    core = m > .55
    now = float(np.median(L[..., 0][core]))
    # more light, not a lighter colour: worked out on the light itself
    lin = np.where(I <= .04045, I / 12.92, ((I + .055) / 1.055) ** 2.4)
    y_of = lambda l: ((l + 16) / 116) ** 3 if l > 8 else l / 903.3
    gain = y_of(want) / max(y_of(now), 1e-4)
    out = lin * (1 + (gain - 1) * m[..., None])
    out = out / (1 + np.clip(out - .55, 0, None) * .6)
    I2 = np.where(out <= .0031308, out * 12.92, 1.055 * np.maximum(out, 1e-6) ** (1 / 2.4) - .055)
    # lit from the same side as her face, so a little less red than the shadow was
    L2 = cv2.cvtColor(np.clip(I2, 0, 1).astype(np.float32), cv2.COLOR_RGB2LAB)
    c = np.hypot(L2[..., 1], L2[..., 2])
    k_ = np.where(c > 30, 1 - (1 - 30 / np.maximum(c, 1)) * m, 1)
    L2[..., 1] *= k_
    L2[..., 2] *= k_
    I2 = np.clip(cv2.cvtColor(L2, cv2.COLOR_LAB2RGB), 0, 1)
    im = Image.fromarray((np.dstack([I2, A]) * 255).round().clip(0, 255).astype(np.uint8), 'RGBA')
    im.save(f, 'WEBP', quality=84, alpha_quality=80, method=5)
    print(k, 'light', round(now), '->', want, 'gain', round(gain, 1), os.path.getsize(f) // 1024, 'KB')
    r = 3.4 * s
    box = (int(x - r), int(max(0, y - r)), int(x + r), int(y + r))
    pic = []
    for g in (keep, f):
        i = Image.open(g).convert('RGBA'); b = Image.new('RGBA', i.size, (217, 207, 192, 255)); b.alpha_composite(i); pic.append(b.crop(box).convert('RGB').resize((420, round(420 * (box[3] - box[1]) / (box[2] - box[0])))))
    return pic


if __name__ == '__main__':
    p = [i for k in (sys.argv[1:] or TO) for i in lift(k)]
    s = Image.new('RGB', (sum(i.width for i in p), max(i.height for i in p))); x = 0
    for i in p: s.paste(i, (x, 0)); x += i.width
    s.save('r6/lobe-before-after.jpg', quality=92)
