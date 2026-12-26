"""One shadow for all seven baguettes, and each of them without it.
Their close-ups are one photograph in seven colours: the same outline to the pixel. When one colour comes over
another, two shadows cut along one line leave a hairline between them. So the shadow is drawn once, beneath.
Reads p/<key>-jewel.webp (they stay as they are), writes p/<key>-piece.webp and p/baguette-shade.webp.
A WebP keeps its colours and its cover apart: only the cover is written anew, the colours are the same bits as before.
Run from trial/: PYTHONPATH=py python3 calm/shade.py   (after jewel.py and calm/navy.py)"""
import io, os, struct
import numpy as np, cv2
from PIL import Image
P = 'app3/public/p/'
KEYS = 'navy rouge pink amethyst noir crystal silver'.split()
def chunks(b):
    assert b[:4] == b'RIFF' and b[8:12] == b'WEBP'; at, out = 12, []
    while at < len(b):
        n = struct.unpack('<I', b[at + 4:at + 8])[0]; out.append((b[at:at + 4], b[at + 8:at + 8 + n])); at += 8 + n + (n & 1)
    return out
def riff(cs):
    body = b'WEBP' + b''.join(t + struct.pack('<I', len(d)) + d + (b'\0' if len(d) & 1 else b'') for t, d in cs); return b'RIFF' + struct.pack('<I', len(body)) + body
load = lambda b: np.asarray(Image.open(io.BytesIO(b)).convert('RGBA')).astype(np.float64)
raw = {k: open(P + k + '-jewel.webp', 'rb').read() for k in KEYS}; pics = {k: load(b) for k, b in raw.items()}
ref = pics['navy']; H, W = ref.shape[:2]; solid = ref[..., 3] == 255
for k, p in pics.items(): assert (solid == (p[..., 3] == 255)).all(), k
black = ~solid & (ref[..., :3].sum(2) <= 12)
# the shadow as it lies beside the piece, carried on beneath it: at first simply the nearest, then smoothed there only
known = black & ~cv2.dilate((~black).astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool); a = ref[..., 3]
_, lab = cv2.distanceTransformWithLabels((~known).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
near = np.zeros(lab.max() + 1); near[lab[known]] = a[known]; s = np.where(known, a, near[lab])
for r in (31, 21, 11, 7, 5):
    for _ in range(6): s = np.where(known, a, cv2.GaussianBlur(s, (0, 0), r / 3))
sheet = np.zeros((H, W, 4), np.uint8); sheet[..., 3] = np.clip(np.round(s), 0, 255)
Image.fromarray(sheet).resize((W // 4, H // 4), Image.LANCZOS).save(P + 'baguette-shade.webp', quality=60, alpha_quality=80, method=6)
sh = np.asarray(Image.open(P + 'baguette-shade.webp').convert('RGBA').resize((W, H), Image.BICUBIC)).astype(float)[..., 3] / 255
print('shadow', os.path.getsize(P + 'baguette-shade.webp'), 'bytes; beside the piece off by', abs(sh * 255 - a)[known].mean().round(2), 'at most', abs(sh * 255 - a)[known].max())
for k, p in pics.items():
    al, rgb = p[..., 3:] / 255, p[..., :3]; want = rgb * al + 255 * (1 - al)                       # on white, as it was
    lit = 255 * (1 - sh[..., None]); way = rgb - lit                                              # the least cover that looks the same over the shadow
    c = np.clip(((want - lit) * way).sum(2) / np.maximum((way ** 2).sum(2), 1), 0, 1); c = np.where(solid, 1, np.where((rgb.sum(2) <= 12) | (c < .03), 0, c))
    buf = io.BytesIO(); Image.fromarray(np.dstack([rgb, c * 255]).round().astype(np.uint8)).save(buf, 'WEBP', quality=50, alpha_quality=100, method=6)
    cover = dict(chunks(buf.getvalue()))[b'ALPH']; out = riff([(t, cover if t == b'ALPH' else d) for t, d in chunks(raw[k])]); open(P + k + '-piece.webp', 'wb').write(out)
    q = load(out); assert (q[..., :3][solid] == rgb[solid]).all(), 'the colours are not the same'
    qa = q[..., 3:] / 255; e = abs(q[..., :3] * qa + lit * (1 - qa) - want).max(2); rim = ~solid & (cv2.dilate(solid.astype(np.uint8), np.ones((7, 7), np.uint8)) > 0)
    print(k, len(raw[k]), '->', len(out), 'bytes; in the stones the same bits; along the edge off by', e[rim].mean().round(2), 'at most', e[rim].max().round(), '; elsewhere', e[~rim].mean().round(3))
