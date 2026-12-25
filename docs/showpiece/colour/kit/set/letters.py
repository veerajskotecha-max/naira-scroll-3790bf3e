"""The brand serif's own measures, to draw a rupee sign that belongs to it."""
import sys; sys.path.insert(0, 'py')
from fontTools.ttLib import TTFont
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
f = TTFont('../mirror/public/fonts/Velista.ttf'); cm = f.getBestCmap(); gs = f.getGlyphSet(); print('upm', f['head'].unitsPerEm)
for c in '0123456789RPFELSI%':
    n = cm[ord(c)]; b = BoundsPen(gs); gs[n].draw(b); print(c, n, 'adv', f['hmtx'][n], 'box', b.bounds)
for c in 'RPF7':
    p = SVGPathPen(gs); gs[cm[ord(c)]].draw(p); print(c, p.getCommands()[:1200])
