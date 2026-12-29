"""What belongs together, for every piece and every colour of it: judged by eye from the photographs of all 222.
   2 = the same design in another kind of piece, 1 = it matches (its stones, its cut, its motif, its metalwork), 0 = it goes with it.
cd S/trial && PYTHONPATH=py:q python3 s1/kin.py        writes app3/src/kin.json and says what is thin"""
import json, sys, re, collections, six
M = six.merged(); O = json.load(open('../all/order.json')); LAY = json.load(open('app3/src/lay.json'))
PLACE = {h: ('ear' if i < 68 else 'neck' if i < 110 else 'hand' if i < 184 else 'ring') for i, h in enumerate(O)}
KITS = {h for h in O if h + '/ear' in LAY}
# the colours or metals a piece comes in
OPT = {h: [o['say'] for c in M[h]['choice'] if c['name'] != 'Size' for o in c['of']] for h in O if M[h].get('choice')}
OPT = {h: v for h, v in OPT.items() if v}
UNITS = [u for h in O for u in ([f'{h}~{s}' for s in OPT[h]] if h in OPT else [h])]
base = lambda u: u.split('~')[0]
place = lambda u: PLACE[base(u)]

# ---------------------------------------------------------------- metal, colour of the stones, how strong it is on her (1 fine, 2 middle, 3 bold)
SILVER = 'aqua-heart-drops-silver emerald-deco-hoops emerald-halo-c-hoops pearl-blossom-earrings pearl-double-halo-studs petite-bow-studs prism-cluster-studs-silver riviere-huggies-silver silver-drop-earrings solitaire-whisper-studs tri-row-baguette-hoops verdant-cushion-studs verdant-drop-earrings serpentine-whisper-chain-silver amethyst-filament-bracelet-silver bougainvillea-vine-bracelet confetti-carre-bracelet-silver crystal-baguette-bracelet-silver crystal-filament-bracelet-silver noir-filament-bracelet-silver noir-riviere-bracelet-silver prism-riviere-bracelet cushion-halo-ring pave-wrap-ring silver-dome-ring verdant-eternity-band vintage-halo-ring whisper-pave-band'.split()
TWO = 'duo-link-necklace two-tone-heart-snake-chain duo-link-bracelet garnet-cable-cuff heartbead-bracelet roman-numeral-trio-ring'.split()
ROSE = 'crystal-filament-bracelet-rose-tone rose-verdant-band'.split()
def metal(u):
    if u.endswith('~Silver'): return 's'
    if u.endswith('~Gold'): return 'g'
    b = base(u); return 's' if b in SILVER else '2' if b in TWO else 'r' if b in ROSE else 'g'
TONE = {}
def tone_(t, s): TONE.update({h: t for h in s.split()})
tone_('green', 'emerald-deco-hoops emerald-halo-c-hoops emerald-square-ear-cuff verdant-circlet-studs verdant-cushion-studs emerald-carre-bracelet verdant-filament-bracelet verdant-ovale-bracelet vert-riviere-bracelet rose-verdant-band verdant-eternity-band baguette-huggies~Emerald baguette-tennis-necklace~Emerald baguette-tennis-bracelet~Emerald baguette-eternity-band~Emerald')
tone_('teal', 'verdant-drop-earrings'); tone_('mint', 'mint-pear-drop-earrings')
tone_('red', 'clover-garland-necklace garnet-cable-cuff rouge-baguette-bracelet rouge-filament-bracelet rouge-ovale-bracelet rouge-riviere-bracelet rouge-riviere-classique-bracelet baguette-huggies~Ruby baguette-tennis-necklace~Ruby baguette-tennis-bracelet~Ruby baguette-eternity-band~Ruby')
tone_('violet', 'amethyst-baguette-bracelet amethyst-carre-bracelet amethyst-filament-bracelet-silver amethyst-riviere-bracelet amethyst-riviere-classique-bracelet baguette-huggies~Amethyst baguette-eternity-band~Amethyst bougainvillea-vine-bracelet~Violet')
tone_('lilac', 'lilac-flutter-studs lilac-carre-bracelet lilac-papillon-ring aquarelle-riviere-bracelet~Lavender')
tone_('pink', 'blush-carre-bracelet blush-station-bracelet pink-baguette-bracelet pink-riviere-classique-bracelet blush-cluster-ring aquarelle-riviere-bracelet~Pink clover-garland-bracelet~Pink bougainvillea-vine-bracelet~Fuchsia')
tone_('blue', 'midnight-riviere-bracelet navy-baguette-bracelet navy-ovale-bracelet navy-riviere-classique-bracelet sapphire-carre-bracelet nazar-cable-bangle'); TONE['aquarelle-riviere-bracelet~Royal Blue'] = 'blue'
tone_('aqua', 'aqua-heart-drops-silver fish-drop-earrings~Blue'); TONE['clover-garland-bracelet~Sky Blue'] = 'aqua'
tone_('black', 'monochrome-enamel-hoops noir-baguette-bracelet noir-carre-bracelet noir-filament-bracelet-silver noir-riviere-bracelet-silver')
tone_('multi', 'prism-cluster-studs-silver prism-emerald-cut-hoops prism-pear-drop-hoops prism-pear-drop-necklace confetti-carre-bracelet confetti-carre-bracelet-silver prism-riviere-bracelet sorbet-riviere-bracelet')
tone_('champagne', 'champagne-carre-bracelet halo-curve-ring')
tone_('pearl', 'baguette-halo-drops filigree-bloom-studs pearl-blossom-earrings pearl-cradle-hoops pearl-double-halo-studs pearl-drop-studs pearl-nugget-hoops pearl-point-studs solitaire-pearl-drops baroque-pearl-lariat pearl-crescent-pendant pearl-heart-layered-necklace pearl-legacy-necklace petite-pearl-chain baroque-bloom-cuff baroque-shell-bracelet pearl-link-bracelet pearl-reverie-bracelet torsade-pearl-cuff pearl-ribbon-ring')
tone_('plain', 'bold-dome-huggies brushed-gold-huggies facet-dome-drops molten-bloom-hoops molten-wave-ear-cuff open-heart-huggie-drops petite-square-huggies torsade-huggies woven-gold-hoops duo-link-necklace toggle-link-chain droplet-open-cuff duo-link-bracelet heartbead-bracelet kiss-knot-bangle molten-panel-bracelet open-heart-layered-bracelet orb-cable-cuff silk-mesh-cuff triple-dawn-cuff droplet-open-ring granule-dome-ring mesh-band-ring silver-dome-ring tubogas-dome-ring watch-link-ring roman-numeral-trio-ring')
tone = lambda u: TONE.get(u) or TONE.get(base(u)) or 'clear'
BOLD = set('bold-dome-huggies bold-nocturne-drops emerald-deco-hoops emerald-halo-c-hoops facet-dome-drops monochrome-enamel-hoops pave-teardrop-dome-earrings pearl-double-halo-studs silver-drop-earrings textured-gold-hoops torsade-huggies woven-gold-hoops petite-bow-studs baguette-tennis-necklace bold-nocturne-chain clover-garland-necklace duo-link-necklace marquise-riviere-necklace pearl-legacy-necklace two-tone-heart-snake-chain baroque-shell-bracelet bold-nocturne-bracelet marquise-wheat-cuff molten-panel-bracelet prism-riviere-bracelet silk-mesh-cuff triple-dawn-cuff triple-coil-wrap-bangle lilac-papillon-ring chain-drop-dome-ring'.split())
FINE = set('clover-drop-earrings clover-petal-huggies clover-trio-edit cushion-solitaire-studs emerald-cut-solitaire-studs heart-solitaire-drop-studs heart-solitaire-huggies lilac-flutter-studs lotus-pear-drop-studs lumiere-oval-solitaire-studs marquise-solitaire-studs mint-pear-drop-earrings pear-baguette-duet-studs petal-flower-studs petite-pear-solitaire-studs solitaire-charm-huggies solitaire-drop-huggies twin-heart-studs baguette-huggies asscher-solitaire-pendant bow-pear-drop-necklace clover-drop-pendant-necklace cushion-bezel-pendant dewdrop-bezel-necklace lumiere-oval-solitaire-pendant marquise-layering-set petite-heart-trio-necklace petite-pear-solitaire-necklace round-solitaire-pendant fine-tennis-bracelet marquise-station-bracelet petite-riviere-bracelet ribbon-bead-bracelet open-heart-layered-bracelet clover-garland-bracelet riviere-classique-bracelet'.split())
weight = lambda u: 3 if base(u) in BOLD else 1 if base(u) in FINE else 2

# ---------------------------------------------------------------- the ties
T = collections.defaultdict(dict); N = [0]
def units(s):
    out = []
    for w in s.replace('Royal Blue', 'Royal_Blue').replace('Sky Blue', 'Sky_Blue').split():
        w = w.replace('_', ' ')
        assert base(w) in PLACE, w
        if '~' in w: assert w in UNITS, w; out.append(w)
        elif w in OPT: out += [f'{w}~{o}' for o in OPT[w]]
        else: out.append(w)
    return out
def one(a, b, s):
    """b is worn with a (not the other way round)."""
    for x in units(a):
        for y in units(b):
            if place(x) != place(y) and base(x) != base(y) and (y not in T[x] or T[x][y][0] < s): N[0] += 1; T[x][y] = (s, N[0])
def both(a, b, s): one(a, b, s); one(b, a, s)
def club(s, *lists):
    """all of them belong together"""
    for i, a in enumerate(lists):
        for b in lists[i+1:]: both(a, b, s)

# baguettes: a row of upright stones, in every colour it is made in
club(2, 'baguette-huggies~Crystal baguette-arc-hoops', 'baguette-tennis-necklace~Crystal', 'crystal-baguette-bracelet baguette-tennis-bracelet~Crystal', 'crystal-baguette-eternity-ring')
club(2, 'baguette-huggies~Ruby', 'baguette-tennis-necklace~Ruby', 'baguette-tennis-bracelet~Ruby rouge-baguette-bracelet', 'baguette-eternity-band~Ruby')
club(2, 'baguette-huggies~Emerald', 'baguette-tennis-necklace~Emerald', 'baguette-tennis-bracelet~Emerald', 'baguette-eternity-band~Emerald')
club(2, 'baguette-huggies~Amethyst', 'amethyst-baguette-bracelet', 'baguette-eternity-band~Amethyst')
one('amethyst-baguette-bracelet baguette-huggies~Amethyst baguette-eternity-band~Amethyst', 'baguette-tennis-necklace~Crystal', 2)
one('noir-baguette-bracelet', 'monochrome-enamel-hoops', 1)
one('navy-baguette-bracelet noir-baguette-bracelet pink-baguette-bracelet', 'baguette-huggies~Crystal baguette-arc-hoops baguette-tennis-necklace~Crystal crystal-baguette-eternity-ring', 2)
one('pink-baguette-bracelet', 'blush-cluster-ring', 1)
one('crystal-baguette-bracelet baguette-tennis-bracelet~Crystal baguette-tennis-necklace~Crystal navy-baguette-bracelet noir-baguette-bracelet pink-baguette-bracelet baguette-arc-hoops baguette-huggies~Crystal', 'mosaic-baguette-band', 1)
one('mosaic-baguette-band', 'pear-baguette-duet-studs baguette-huggies~Crystal baguette-arc-hoops baguette-tennis-necklace~Crystal crystal-baguette-bracelet baguette-tennis-bracelet~Crystal', 1)
one('crystal-baguette-eternity-ring', 'pear-baguette-duet-studs', 1)
# the same in silver
club(2, 'tri-row-baguette-hoops', 'crystal-baguette-bracelet-silver')
# nocturne, duo, droplet, mesh, star, coil, watch links
club(2, 'bold-nocturne-drops', 'bold-nocturne-chain', 'bold-nocturne-bracelet')
both('bold-nocturne-drops bold-nocturne-chain bold-nocturne-bracelet', 'chain-drop-dome-ring~Gold', 1)
club(2, 'duo-link-necklace', 'duo-link-bracelet')
both('duo-link-necklace duo-link-bracelet', 'roman-numeral-trio-ring', 1)
one('duo-link-necklace duo-link-bracelet', 'watch-link-ring~Gold brushed-gold-huggies silver-drop-earrings', 1)
one('roman-numeral-trio-ring', 'brushed-gold-huggies', 1)
for m in ('Gold', 'Silver'):
    club(2, f'droplet-open-cuff~{m}', f'droplet-open-ring~{m}')
    club(2, f'silk-mesh-cuff~{m}', f'mesh-band-ring~{m}')
    club(2, f'north-star-bangle~{m}', f'star-point-band~{m}')
    both(f'north-star-bangle~{m}', f'linked-trio-ring~{m}', 1)
    club(2, f'kiss-knot-bangle~{m} triple-coil-wrap-bangle~{m}', f'tubogas-dome-ring~{m}')
    both(f'kiss-knot-bangle~{m} triple-coil-wrap-bangle~{m} tubogas-dome-ring~{m}', f'marquise-drop-choker~{m}', 1)
both('triple-coil-wrap-bangle~Gold', 'charm-box-chain slim-pave-huggies', 1)
both('molten-panel-bracelet', 'watch-link-ring~Gold', 2)
one('watch-link-ring~Gold', 'bold-nocturne-bracelet', 1); one('watch-link-ring~Silver', 'duo-link-bracelet', 1)
one('watch-link-ring~Gold molten-panel-bracelet', 'toggle-link-chain brushed-gold-huggies', 1); one('watch-link-ring~Silver', 'silver-drop-earrings', 1)
one('star-point-band~Gold north-star-bangle~Gold linked-trio-ring~Gold', 'quatrefoil-eclat-studs', 1); one('quatrefoil-eclat-studs', 'north-star-bangle~Gold star-point-band~Gold', 1)
# clovers
club(2, 'clover-drop-earrings clover-petal-huggies clover-trio-edit', 'clover-drop-pendant-necklace', 'clover-chain-bracelet')
both('clover-drop-earrings clover-petal-huggies clover-trio-edit clover-drop-pendant-necklace', 'clover-garland-bracelet~White', 1)
both('clover-garland-necklace', 'clover-garland-bracelet~Pink clover-garland-bracelet~White', 2)
one('clover-garland-bracelet~White clover-garland-bracelet~Pink', 'clover-petal-huggies clover-drop-earrings clover-trio-edit clover-drop-pendant-necklace', 1)
one('clover-garland-bracelet~Sky Blue'.replace('Sky Blue', 'Sky_Blue'), 'clover-drop-pendant-necklace clover-petal-huggies clover-drop-earrings fish-drop-earrings~Blue', 1)
one('clover-garland-bracelet~Pink', 'blush-cluster-ring', 1)
one('clover-garland-necklace', 'clover-petal-huggies clover-drop-earrings baguette-huggies~Ruby baguette-eternity-band~Ruby', 1)
one('quatrefoil-eclat-studs', 'clover-drop-pendant-necklace', 1)
both('petal-flower-studs~Gold', 'clover-drop-pendant-necklace soleil-petal-pendant clover-chain-bracelet clover-garland-bracelet~White', 1)
both('petal-flower-studs~Silver', 'bougainvillea-vine-bracelet~White', 1); one('bougainvillea-vine-bracelet', 'petal-flower-studs~Silver', 1)
both('filigree-bloom-studs', 'soleil-petal-pendant', 1)
one('fish-drop-earrings~Blue', 'clover-garland-bracelet~Sky_Blue', 1)
# hearts
club(2, 'twin-heart-studs', 'twin-heart-necklace')
both('heart-solitaire-huggies', 'heartline-paperclip-necklace petite-heart-trio-necklace', 1)
both('heart-solitaire-drop-studs twin-heart-studs', 'petite-heart-trio-necklace', 1)
both('open-heart-huggie-drops', 'open-heart-layered-bracelet heartbead-bracelet petite-heart-trio-necklace', 1)
both('two-tone-heart-snake-chain', 'heartbead-bracelet', 2)
one('two-tone-heart-snake-chain', 'open-heart-huggie-drops heart-solitaire-drop-studs', 1)
both('pave-open-heart-studs', 'heartline-paperclip-necklace open-heart-layered-bracelet petite-heart-trio-necklace', 1)
one('molten-heart-studs', 'heartline-paperclip-necklace', 1)
one('heart-solitaire-huggies heart-solitaire-drop-studs molten-heart-studs heartline-paperclip-necklace petite-heart-trio-necklace twin-heart-necklace', 'open-heart-layered-bracelet heartbead-bracelet', 1)
one('open-heart-layered-bracelet', 'petite-heart-trio-necklace heartline-paperclip-necklace heart-solitaire-drop-studs heart-solitaire-huggies', 1)
one('heartbead-bracelet', 'petite-heart-trio-necklace heart-solitaire-drop-studs', 1)
one('twin-heart-necklace', 'heart-solitaire-drop-studs heart-solitaire-huggies', 1)
both('pearl-heart-layered-necklace', 'open-heart-layered-bracelet pearl-cradle-hoops open-heart-huggie-drops', 1)
one('aqua-heart-drops-silver', 'two-tone-heart-snake-chain', 1)
# bows
club(2, 'ribbon-bow-earrings', 'bow-pear-drop-necklace', 'ribbon-bead-bracelet')
both('ribbon-bow-earrings bow-pear-drop-necklace ribbon-bead-bracelet', 'pearl-ribbon-ring', 1)
both('twin-heart-studs twin-heart-necklace', 'ribbon-bead-bracelet', 1)
both('bow-pear-drop-necklace', 'lotus-pear-drop-studs', 1)
one('bow-and-heart-gift-set', 'ribbon-bead-bracelet pearl-ribbon-ring', 1); one('ribbon-bead-bracelet pearl-ribbon-ring', 'bow-and-heart-gift-set', 1)
one('petite-bow-studs', 'bougainvillea-vine-bracelet~White', 1)
# pearls
club(2, 'pearl-legacy-necklace', 'baroque-shell-bracelet')
both('pearl-cradle-hoops pearl-drop-studs', 'pearl-legacy-necklace baroque-shell-bracelet', 1)
both('pearl-point-studs', 'pearl-crescent-pendant', 2)
both('pearl-crescent-pendant', 'pearl-reverie-bracelet pearl-link-bracelet torsade-pearl-cuff', 1)
both('pearl-cradle-hoops pearl-drop-studs pearl-point-studs', 'pearl-reverie-bracelet pearl-link-bracelet', 1)
both('pearl-point-studs', 'torsade-pearl-cuff', 1)
both('baroque-pearl-lariat petite-pearl-chain', 'pearl-reverie-bracelet pearl-link-bracelet pearl-cradle-hoops pearl-drop-studs', 1)
both('pearl-nugget-hoops solitaire-pearl-drops filigree-bloom-studs', 'pearl-crescent-pendant pearl-reverie-bracelet pearl-link-bracelet', 1)
one('pearl-reverie-bracelet pearl-link-bracelet', 'pearl-legacy-necklace', 1)
one('pearl-cradle-hoops pearl-drop-studs', 'pearl-crescent-pendant', 1); one('pearl-crescent-pendant', 'pearl-cradle-hoops pearl-drop-studs', 1)
both('pearl-ribbon-ring', 'pearl-cradle-hoops pearl-drop-studs pearl-point-studs pearl-crescent-pendant pearl-reverie-bracelet pearl-link-bracelet pearl-legacy-necklace baroque-shell-bracelet pearl-nugget-hoops solitaire-pearl-drops filigree-bloom-studs baroque-pearl-lariat petite-pearl-chain pearl-heart-layered-necklace torsade-pearl-cuff', 1)
one('baguette-halo-drops', 'pearl-crescent-pendant pearl-ribbon-ring crystal-baguette-bracelet', 1)
both('baroque-bloom-cuff', 'halo-curve-ring', 1); one('baroque-bloom-cuff', 'pearl-crescent-pendant pearl-drop-studs', 1)
one('champagne-carre-bracelet', 'halo-curve-ring', 1); one('halo-curve-ring', 'champagne-carre-bracelet', 1)
one('pearl-double-halo-studs pearl-blossom-earrings', 'cushion-halo-ring vintage-halo-ring', 1); one('cushion-halo-ring vintage-halo-ring', 'pearl-double-halo-studs', 1)
one('pearl-blossom-earrings', 'bougainvillea-vine-bracelet~White', 1)
# one stone: pear, asscher and cushion, oval, round
club(2, 'petite-pear-solitaire-studs', 'petite-pear-solitaire-necklace', 'petite-pear-solitaire-ring')
both('petite-pear-solitaire-studs petite-pear-solitaire-necklace petite-pear-solitaire-ring', 'pear-point-open-cuff', 1)
club(2, 'asscher-solitaire-pendant', 'asscher-solitaire-ring')
both('cushion-solitaire-studs emerald-cut-solitaire-studs', 'asscher-solitaire-pendant asscher-solitaire-ring', 1)
club(2, 'cushion-bezel-pendant', 'cushion-solitaire-ring'); both('cushion-bezel-set', 'cushion-solitaire-ring', 2)
both('cushion-solitaire-studs', 'cushion-bezel-pendant cushion-solitaire-ring serpentine-whisper-chain', 1)
one('cushion-bezel-pendant cushion-bezel-set serpentine-whisper-chain', 'asscher-solitaire-ring', 1); one('asscher-solitaire-ring', 'serpentine-whisper-chain cushion-bezel-pendant', 1)
one('cushion-solitaire-ring', 'serpentine-whisper-chain', 1)
club(2, 'lumiere-oval-solitaire-studs', 'lumiere-oval-solitaire-pendant', 'lumiere-oval-solitaire-ring')
club(2, 'lumiere-oval-necklace', 'lumiere-oval-bracelet')
both('lumiere-oval-solitaire-studs lumiere-oval-solitaire-pendant', 'molten-wave-oval-ring', 1)
one('navy-ovale-bracelet rouge-ovale-bracelet verdant-ovale-bracelet lumiere-oval-bracelet lumiere-solitaire-bracelet lumiere-oval-necklace', 'lumiere-oval-solitaire-studs lumiere-oval-solitaire-pendant lumiere-oval-solitaire-ring', 1)
one('navy-ovale-bracelet lumiere-oval-bracelet lumiere-oval-necklace', 'molten-wave-oval-ring', 1)
one('lumiere-oval-solitaire-studs lumiere-oval-solitaire-pendant lumiere-oval-solitaire-ring', 'lumiere-oval-bracelet', 1)
both('solitaire-drop-huggies solitaire-charm-huggies quartet-round-drop-earrings', 'round-solitaire-pendant first-light-set', 1)
one('first-light-set', 'asscher-solitaire-ring', 1)
CLEAR = 'crystal-riviere-bracelet riviere-classique-bracelet fine-tennis-bracelet petite-riviere-bracelet aquarelle-riviere-bracelet~White riviere-of-light-bracelet riviere-eternal-bracelet lumiere-solitaire-bracelet'
one(CLEAR, 'quartet-round-drop-earrings solitaire-drop-huggies round-solitaire-pendant seven-stone-station-necklace pave-bypass-ring', 1)
one('quartet-round-drop-earrings', 'seven-stone-station-necklace', 1)
one('quartet-round-drop-earrings solitaire-drop-huggies solitaire-charm-huggies round-solitaire-pendant round-bezel-set first-light-set seven-stone-station-necklace', 'crystal-riviere-bracelet fine-tennis-bracelet riviere-classique-bracelet petite-riviere-bracelet riviere-of-light-bracelet riviere-eternal-bracelet', 1)
one('seven-stone-station-necklace', 'solitaire-drop-huggies quartet-round-drop-earrings triad-two-finger-ring', 1)
one('triad-two-finger-ring', 'seven-stone-station-necklace pear-baguette-duet-studs', 1); one('trillion-bezel-set', 'triad-two-finger-ring', 1)
one('round-bezel-set round-solitaire-pendant', 'pave-bypass-ring', 1)
# marquise
club(2, 'framed-marquise-studs', 'marquise-layering-set', 'marquise-station-bracelet')
both('marquise-riviere-necklace', 'marquise-wheat-cuff', 2)
both('marquise-solitaire-studs', 'marquise-riviere-necklace marquise-wheat-cuff marquise-layering-set marquise-station-bracelet marquise-drop-choker~Gold', 1)
both('framed-marquise-studs marquise-layering-set marquise-station-bracelet marquise-solitaire-studs marquise-riviere-necklace marquise-wheat-cuff', 'marquise-baguette-open-ring marquise-molten-bar-ring', 1)
one('marquise-riviere-necklace', 'marquise-station-bracelet', 1); one('marquise-wheat-cuff', 'marquise-layering-set', 1)
one('marquise-drop-choker~Gold', 'marquise-station-bracelet marquise-baguette-open-ring', 1); one('marquise-drop-choker~Gold marquise-wheat-cuff', 'lotus-pear-drop-studs', 1); one('lotus-pear-drop-studs', 'marquise-drop-choker~Gold marquise-wheat-cuff', 1)
one('marquise-molten-bar-ring', 'molten-solitaire-pendant', 1); one('marquise-baguette-open-ring', 'pear-baguette-duet-studs', 1)
# pears and drops
both('cascade-pear-drop-earrings', 'pear-fringe-wave-necklace', 2)
both('pear-tusk-earrings crystal-pear-ear-cuff', 'pear-point-open-cuff', 2)
both('cascade-pear-drop-earrings pear-fringe-wave-necklace dewdrop-bezel-necklace teardrop-lariat v-bar-teardrop-necklace mint-pear-drop-earrings lotus-pear-drop-studs', 'pear-point-open-cuff', 1)
one('cascade-pear-drop-earrings pear-fringe-wave-necklace dewdrop-bezel-necklace mint-pear-drop-earrings lotus-pear-drop-studs crystal-pear-ear-cuff pear-tusk-earrings v-bar-teardrop-necklace bow-pear-drop-necklace', 'petite-pear-solitaire-ring', 1)
one('crystal-pear-ear-cuff pear-tusk-earrings mint-pear-drop-earrings pear-baguette-duet-studs cascade-pear-drop-earrings', 'petite-pear-solitaire-necklace', 1)
one('crystal-pear-ear-cuff petite-pear-solitaire-studs petite-pear-solitaire-ring', 'dewdrop-bezel-necklace', 1); one('dewdrop-bezel-necklace', 'petite-pear-solitaire-studs crystal-pear-ear-cuff', 1)
one('v-bar-teardrop-necklace', 'pear-tusk-earrings petite-pear-solitaire-studs', 1); one('petite-pear-solitaire-ring', 'pear-fringe-wave-necklace', 1)
both('teardrop-lariat', 'pave-teardrop-dome-earrings', 2)
one('pear-baguette-duet-studs', 'mixed-cut-quartet-ring marquise-baguette-open-ring mosaic-baguette-band crystal-baguette-bracelet', 1); one('mixed-cut-quartet-ring twin-cluster-open-ring', 'pear-baguette-duet-studs seven-stone-station-necklace', 1)
# pave
one('pave-teardrop-dome-earrings', 'charm-box-chain triple-coil-wrap-bangle~Gold pave-bypass-ring', 1)
both('slim-pave-huggies charm-box-chain', 'pave-bypass-ring chevron-whisper-ring pave-zigzag-ring petite-pave-band', 1); both('slim-pave-huggies', 'charm-box-chain', 1)
one('pave-bypass-ring chevron-whisper-ring pave-zigzag-ring petite-pave-band', 'triple-coil-wrap-bangle~Gold fine-tennis-bracelet', 1); one('triple-coil-wrap-bangle~Gold', 'pave-bypass-ring', 1)
one('teardrop-lariat', 'pave-bypass-ring', 1)
one('textured-gold-hoops', 'charm-box-chain north-star-bangle~Gold star-point-band~Gold', 1); one('north-star-bangle~Gold star-point-band~Gold linked-trio-ring~Gold', 'textured-gold-hoops charm-box-chain', 1)
one('tile-stone-bangle', 'star-point-band~Gold charm-box-chain slim-pave-huggies', 1)
one('serpent-wrap-ring', 'serpentine-whisper-chain emerald-square-ear-cuff triple-coil-wrap-bangle~Gold', 1); one('emerald-square-ear-cuff', 'serpent-wrap-ring', 1)
# molten gold
both('molten-heart-studs', 'molten-solitaire-pendant molten-crystal-pendant-petite', 2)
both('molten-heart-studs molten-solitaire-pendant molten-crystal-pendant-petite molten-wave-ear-cuff molten-bloom-hoops', 'molten-wave-oval-ring marquise-molten-bar-ring', 1)
both('molten-wave-ear-cuff molten-bloom-hoops', 'molten-solitaire-pendant molten-crystal-pendant-petite triple-dawn-cuff', 1); both('triple-dawn-cuff', 'molten-solitaire-pendant molten-wave-oval-ring', 1)
one('molten-heart-studs molten-solitaire-pendant molten-crystal-pendant-petite molten-wave-ear-cuff molten-bloom-hoops molten-wave-oval-ring marquise-molten-bar-ring', 'droplet-open-cuff~Gold', 1); one('droplet-open-cuff~Gold droplet-open-ring~Gold', 'molten-wave-ear-cuff', 1)
one('triple-dawn-cuff', 'droplet-open-ring~Gold facet-dome-drops', 1); one('emerald-cut-solitaire-studs', 'molten-crystal-pendant-petite crystal-baguette-bracelet', 1); one('molten-crystal-pendant-petite', 'emerald-cut-solitaire-studs', 1)
# plain and worked gold
both('bold-dome-huggies', 'chain-drop-dome-ring~Gold', 1); one('bold-dome-huggies', 'droplet-open-cuff~Gold toggle-link-chain', 1)
both('facet-dome-drops brushed-gold-huggies', 'granule-dome-ring~Gold', 1); both('orb-cable-cuff', 'granule-dome-ring~Gold', 1)
one('granule-dome-ring~Gold', 'toggle-link-chain', 1)
both('woven-gold-hoops', 'silk-mesh-cuff~Gold mesh-band-ring~Gold orb-cable-cuff', 1); both('torsade-huggies', 'orb-cable-cuff', 1); one('torsade-huggies', 'tubogas-dome-ring~Gold', 1)
both('woven-gold-hoops brushed-gold-huggies facet-dome-drops torsade-huggies petite-square-huggies', 'toggle-link-chain', 1)
one('facet-dome-drops brushed-gold-huggies', 'orb-cable-cuff', 1); one('orb-cable-cuff', 'facet-dome-drops toggle-link-chain', 1)
one('brushed-gold-huggies', 'silk-mesh-cuff~Gold droplet-open-cuff~Gold', 1); one('droplet-open-cuff~Gold droplet-open-ring~Gold', 'brushed-gold-huggies toggle-link-chain', 1)
one('petite-square-huggies', 'watch-link-ring~Gold duo-link-bracelet', 1)
one('toggle-link-chain', 'bold-nocturne-bracelet watch-link-ring~Gold duo-link-bracelet', 1)
one('silk-mesh-cuff~Gold mesh-band-ring~Gold', 'serpentine-whisper-chain', 1)
one('kiss-knot-bangle~Gold tubogas-dome-ring~Gold', 'woven-gold-hoops brushed-gold-huggies', 1)
one('linked-trio-ring~Gold', 'toggle-link-chain', 1)
both('monochrome-enamel-hoops', 'noir-carre-bracelet nazar-cable-bangle noir-baguette-bracelet', 1)
# green, red, violet, pink, black, many colours
GREEN = 'emerald-carre-bracelet vert-riviere-bracelet verdant-filament-bracelet verdant-ovale-bracelet'
both('emerald-square-ear-cuff', 'emerald-carre-bracelet', 2)
both(GREEN, 'emerald-square-ear-cuff baguette-huggies~Emerald verdant-circlet-studs baguette-tennis-necklace~Emerald baguette-eternity-band~Emerald', 1)
both('emerald-square-ear-cuff verdant-circlet-studs', 'baguette-tennis-necklace~Emerald baguette-eternity-band~Emerald', 1)
one('verdant-circlet-studs', 'pearl-crescent-pendant', 1); one('rose-verdant-band', 'baguette-huggies~Emerald emerald-square-ear-cuff baguette-tennis-necklace~Emerald', 1)
club(2, 'crystal-filament-bracelet-rose-tone', 'rose-verdant-band')
both('emerald-halo-c-hoops', 'verdant-eternity-band', 2); both('emerald-deco-hoops verdant-cushion-studs', 'verdant-eternity-band', 1); one('verdant-drop-earrings', 'cushion-halo-ring', 1)
one('emerald-deco-hoops', 'crystal-baguette-bracelet-silver', 1); one('emerald-halo-c-hoops verdant-eternity-band verdant-cushion-studs', 'crystal-filament-bracelet-silver', 1)
RED = 'rouge-riviere-bracelet rouge-riviere-classique-bracelet rouge-filament-bracelet rouge-ovale-bracelet'
both(RED, 'baguette-huggies~Ruby baguette-tennis-necklace~Ruby baguette-eternity-band~Ruby', 1); one(RED + ' rouge-baguette-bracelet baguette-huggies~Ruby', 'clover-garland-necklace', 1)
one('garnet-cable-cuff', 'baguette-huggies~Ruby baguette-eternity-band~Ruby duo-link-necklace', 1)
VIO = 'amethyst-carre-bracelet amethyst-riviere-bracelet amethyst-riviere-classique-bracelet'
both(VIO, 'baguette-huggies~Amethyst baguette-eternity-band~Amethyst', 1)
club(2, 'lilac-flutter-studs', 'lilac-papillon-ring')
both('lilac-carre-bracelet aquarelle-riviere-bracelet~Lavender', 'lilac-flutter-studs lilac-papillon-ring', 1); one('lilac-carre-bracelet aquarelle-riviere-bracelet~Lavender lilac-flutter-studs', 'baguette-eternity-band~Amethyst', 1); one('lilac-carre-bracelet aquarelle-riviere-bracelet~Lavender', 'baguette-huggies~Amethyst', 1)
both('blush-cluster-ring', 'blush-station-bracelet', 2); both('blush-cluster-ring', 'blush-carre-bracelet pink-riviere-classique-bracelet aquarelle-riviere-bracelet~Pink pink-baguette-bracelet', 1)
both('prism-pear-drop-hoops', 'prism-pear-drop-necklace', 2)
both('prism-emerald-cut-hoops', 'confetti-carre-bracelet prism-pear-drop-necklace', 1); both('prism-pear-drop-hoops prism-pear-drop-necklace', 'confetti-carre-bracelet sorbet-riviere-bracelet', 1); one('sorbet-riviere-bracelet', 'prism-emerald-cut-hoops', 1)
both('prism-cluster-studs-silver', 'prism-riviere-bracelet confetti-carre-bracelet-silver', 1)
# square stones beside square stones, where the colour has nothing of its own
one('blush-carre-bracelet champagne-carre-bracelet sapphire-carre-bracelet noir-carre-bracelet lilac-carre-bracelet amethyst-carre-bracelet', 'cushion-solitaire-studs asscher-solitaire-pendant asscher-solitaire-ring', 1)
one('emerald-carre-bracelet confetti-carre-bracelet', 'asscher-solitaire-ring', 1)
one('cushion-solitaire-studs asscher-solitaire-pendant asscher-solitaire-ring', 'champagne-carre-bracelet', 1)
one('navy-riviere-classique-bracelet midnight-riviere-bracelet aquarelle-riviere-bracelet~Royal_Blue amethyst-riviere-bracelet amethyst-riviere-classique-bracelet pink-riviere-classique-bracelet aquarelle-riviere-bracelet~Pink'.replace('Royal_Blue', 'Royal_Blue'), 'quartet-round-drop-earrings solitaire-drop-huggies round-solitaire-pendant', 1)
one('navy-riviere-classique-bracelet midnight-riviere-bracelet aquarelle-riviere-bracelet~Royal_Blue', 'pave-bypass-ring', 1)
# silver: a square stone in a halo, clear lines
club(2, 'solitaire-whisper-studs', 'cushion-halo-ring whisper-pave-band')
both('serpentine-whisper-chain-silver', 'cushion-halo-ring vintage-halo-ring whisper-pave-band solitaire-whisper-studs crystal-baguette-bracelet-silver crystal-filament-bracelet-silver prism-riviere-bracelet', 1)
one('prism-riviere-bracelet', 'cushion-halo-ring', 1); one('cushion-halo-ring vintage-halo-ring', 'crystal-filament-bracelet-silver prism-riviere-bracelet', 1); one('whisper-pave-band solitaire-whisper-studs', 'crystal-filament-bracelet-silver', 1)
both('riviere-huggies-silver', 'crystal-filament-bracelet-silver', 2)
both('pave-wrap-ring', 'tri-row-baguette-hoops crystal-baguette-bracelet-silver', 1); one('pave-wrap-ring', 'serpentine-whisper-chain-silver crystal-filament-bracelet-silver', 1)
one('serpentine-whisper-chain-silver', 'tri-row-baguette-hoops', 1); one('tri-row-baguette-hoops', 'serpentine-whisper-chain-silver', 1)
one('silver-drop-earrings', 'crystal-baguette-bracelet-silver pave-wrap-ring serpentine-whisper-chain-silver', 1); one('crystal-baguette-bracelet-silver crystal-filament-bracelet-silver', 'silver-drop-earrings cushion-halo-ring', 1)
one('silver-dome-ring granule-dome-ring~Silver', 'silk-mesh-cuff~Silver', 1)

# ---------------------------------------------------------------- what goes with it besides: the same metal, no other colour, best sellers first
SOLD = {h: (M[h].get('shop') or {}).get('sold', 0) or 0 for h in O}
OLD = {h: {('ear' if PLACE.get(x) == 'ear' else PLACE.get(x)): 0 for x in ()} for h in O}
def oldrank(u, v):
    w = M[base(u)].get('with') or {}
    for l in w.values():
        if base(v) in l: return l.index(base(v))
    return 12
NEUTRAL = ('clear', 'plain', 'pearl')
def goes(u, v):
    a, b = metal(u), metal(v)
    if a == 's' and b not in ('s',): return None
    if a == 'g' and b not in ('g',): return None
    if a == 'r' and b not in ('g',): return None
    if a == '2' and b not in ('g', '2', 's'): return None
    ta, tb = tone(u), tone(v)
    if tb not in NEUTRAL and tb != ta: return None
    if tb == 'pearl' and ta not in ('pearl',): return None
    s = oldrank(u, v) * 1.0 + (weight(u) == 3 and weight(v) == 3) * 9 + (abs(weight(u) - weight(v)) > 1 and weight(v) == 3) * 4
    if a == '2': s += {'2': -3, 'g': 0, 's': 2}[b]
    if ta in ('plain',) and tb == 'plain': s -= 3
    return s - min(SOLD[base(v)], 6) * .4
def kin(u):
    r = {}
    for p in ('ear', 'neck', 'hand', 'ring'):
        if p == place(u): continue
        own = sorted((y for y in T[u] if place(y) == p), key=lambda y: (-T[u][y][0], T[u][y][1]))
        rest = [(goes(u, v), i, v) for i, v in enumerate(UNITS) if place(v) == p and v not in own and base(v) != base(u) and base(v) not in KITS]
        rest = [v for g, _, v in sorted(x for x in rest if x[0] is not None)]
        one_, seen = [], {base(y) for y in own}
        for v in rest:
            if base(v) in seen: continue
            seen.add(base(v)); one_.append(v)
        r[p] = [('=' if T[u][y][0] == 2 else '+') + y for y in own] + one_[:9]
    return r

# ---------------------------------------------------------------- like it: the same kind of piece. First the same design in other colours, then the same look
LIKE = [  # (each line: pieces that stand in for one another; the first lines count most)
 'crystal-baguette-bracelet navy-baguette-bracelet amethyst-baguette-bracelet rouge-baguette-bracelet pink-baguette-bracelet noir-baguette-bracelet crystal-baguette-bracelet-silver baguette-tennis-bracelet',
 'emerald-carre-bracelet sapphire-carre-bracelet amethyst-carre-bracelet lilac-carre-bracelet blush-carre-bracelet champagne-carre-bracelet noir-carre-bracelet confetti-carre-bracelet confetti-carre-bracelet-silver',
 'crystal-riviere-bracelet vert-riviere-bracelet rouge-riviere-bracelet amethyst-riviere-bracelet noir-riviere-bracelet-silver midnight-riviere-bracelet aquarelle-riviere-bracelet sorbet-riviere-bracelet',
 'riviere-classique-bracelet navy-riviere-classique-bracelet rouge-riviere-classique-bracelet pink-riviere-classique-bracelet amethyst-riviere-classique-bracelet',
 'crystal-filament-bracelet-silver crystal-filament-bracelet-rose-tone rouge-filament-bracelet verdant-filament-bracelet amethyst-filament-bracelet-silver noir-filament-bracelet-silver',
 'navy-ovale-bracelet rouge-ovale-bracelet verdant-ovale-bracelet',
 'serpentine-whisper-chain serpentine-whisper-chain-silver', 'granule-dome-ring silver-dome-ring', 'baguette-eternity-band crystal-baguette-eternity-ring', 'cushion-bezel-pendant cushion-bezel-set', 'round-bezel-set trillion-bezel-set cushion-bezel-set first-light-set bow-and-heart-gift-set',
]
ALIKE = [
 'crystal-riviere-bracelet riviere-classique-bracelet fine-tennis-bracelet petite-riviere-bracelet riviere-of-light-bracelet riviere-eternal-bracelet lumiere-solitaire-bracelet lumiere-oval-bracelet',
 'prism-riviere-bracelet confetti-carre-bracelet-silver confetti-carre-bracelet sorbet-riviere-bracelet crystal-baguette-bracelet-silver', 'noir-riviere-bracelet-silver noir-filament-bracelet-silver noir-baguette-bracelet noir-carre-bracelet',
 'kiss-knot-bangle triple-coil-wrap-bangle silk-mesh-cuff orb-cable-cuff droplet-open-cuff', 'orb-cable-cuff torsade-pearl-cuff garnet-cable-cuff nazar-cable-bangle droplet-open-cuff', 'north-star-bangle tile-stone-bangle nazar-cable-bangle kiss-knot-bangle',
 'droplet-open-cuff pear-point-open-cuff baroque-bloom-cuff orb-cable-cuff', 'marquise-wheat-cuff pear-point-open-cuff marquise-station-bracelet', 'molten-panel-bracelet bold-nocturne-bracelet kiss-knot-bangle triple-dawn-cuff silk-mesh-cuff',
 'bold-nocturne-bracelet duo-link-bracelet pearl-link-bracelet pearl-reverie-bracelet', 'pearl-link-bracelet pearl-reverie-bracelet baroque-shell-bracelet torsade-pearl-cuff', 'baroque-shell-bracelet pearl-link-bracelet pearl-reverie-bracelet heartbead-bracelet',
 'marquise-station-bracelet ribbon-bead-bracelet clover-garland-bracelet clover-chain-bracelet blush-station-bracelet fine-tennis-bracelet', 'open-heart-layered-bracelet heartbead-bracelet ribbon-bead-bracelet clover-chain-bracelet duo-link-bracelet', 'heartbead-bracelet open-heart-layered-bracelet duo-link-bracelet baroque-shell-bracelet',
 'clover-garland-bracelet bougainvillea-vine-bracelet blush-station-bracelet clover-chain-bracelet marquise-station-bracelet', 'triple-dawn-cuff silk-mesh-cuff droplet-open-cuff orb-cable-cuff', 'petite-riviere-bracelet fine-tennis-bracelet riviere-classique-bracelet',
 # earrings
 'baguette-huggies baguette-arc-hoops prism-emerald-cut-hoops slim-pave-huggies tri-row-baguette-hoops', 'baguette-arc-hoops baguette-huggies textured-gold-hoops tri-row-baguette-hoops slim-pave-huggies', 'prism-emerald-cut-hoops prism-pear-drop-hoops baguette-huggies baguette-arc-hoops',
 'brushed-gold-huggies bold-dome-huggies torsade-huggies petite-square-huggies woven-gold-hoops molten-bloom-hoops', 'woven-gold-hoops torsade-huggies textured-gold-hoops brushed-gold-huggies facet-dome-drops', 'textured-gold-hoops baguette-arc-hoops woven-gold-hoops slim-pave-huggies', 'facet-dome-drops brushed-gold-huggies pave-teardrop-dome-earrings pearl-drop-studs woven-gold-hoops',
 'solitaire-drop-huggies solitaire-charm-huggies heart-solitaire-huggies clover-petal-huggies open-heart-huggie-drops', 'slim-pave-huggies solitaire-drop-huggies baguette-huggies pave-teardrop-dome-earrings textured-gold-hoops',
 'clover-drop-earrings clover-trio-edit clover-petal-huggies petal-flower-studs quatrefoil-eclat-studs', 'petal-flower-studs clover-trio-edit clover-drop-earrings lotus-pear-drop-studs', 'heart-solitaire-huggies heart-solitaire-drop-studs open-heart-huggie-drops pave-open-heart-studs molten-heart-studs twin-heart-studs',
 'twin-heart-studs heart-solitaire-drop-studs petite-pear-solitaire-studs molten-heart-studs', 'cushion-solitaire-studs emerald-cut-solitaire-studs lumiere-oval-solitaire-studs marquise-solitaire-studs petite-pear-solitaire-studs', 'framed-marquise-studs marquise-solitaire-studs emerald-cut-solitaire-studs molten-heart-studs', 'pear-baguette-duet-studs petite-pear-solitaire-studs lotus-pear-drop-studs emerald-cut-solitaire-studs',
 'cascade-pear-drop-earrings quartet-round-drop-earrings lotus-pear-drop-studs mint-pear-drop-earrings', 'quartet-round-drop-earrings cascade-pear-drop-earrings solitaire-drop-huggies bold-nocturne-drops', 'mint-pear-drop-earrings lotus-pear-drop-studs cascade-pear-drop-earrings verdant-circlet-studs', 'pear-tusk-earrings pave-teardrop-dome-earrings crystal-pear-ear-cuff cascade-pear-drop-earrings', 'crystal-pear-ear-cuff emerald-square-ear-cuff molten-wave-ear-cuff pear-tusk-earrings', 'molten-wave-ear-cuff crystal-pear-ear-cuff emerald-square-ear-cuff brushed-gold-huggies molten-bloom-hoops',
 'pearl-cradle-hoops pearl-nugget-hoops pearl-drop-studs pearl-point-studs solitaire-pearl-drops', 'pearl-point-studs filigree-bloom-studs pearl-drop-studs baguette-halo-drops pearl-double-halo-studs', 'pearl-double-halo-studs pearl-blossom-earrings solitaire-whisper-studs pearl-point-studs', 'pearl-blossom-earrings petite-bow-studs pearl-double-halo-studs ribbon-bow-earrings petal-flower-studs',
 'emerald-deco-hoops emerald-halo-c-hoops verdant-cushion-studs verdant-drop-earrings tri-row-baguette-hoops', 'emerald-halo-c-hoops emerald-deco-hoops verdant-cushion-studs verdant-drop-earrings riviere-huggies-silver', 'verdant-drop-earrings aqua-heart-drops-silver silver-drop-earrings verdant-cushion-studs emerald-halo-c-hoops', 'verdant-circlet-studs emerald-square-ear-cuff mint-pear-drop-earrings verdant-cushion-studs', 'emerald-square-ear-cuff crystal-pear-ear-cuff verdant-circlet-studs molten-wave-ear-cuff',
 'silver-drop-earrings verdant-drop-earrings bold-nocturne-drops tri-row-baguette-hoops', 'tri-row-baguette-hoops riviere-huggies-silver silver-drop-earrings emerald-deco-hoops baguette-arc-hoops', 'bold-nocturne-drops silver-drop-earrings pave-teardrop-dome-earrings facet-dome-drops quartet-round-drop-earrings', 'prism-pear-drop-hoops prism-emerald-cut-hoops cascade-pear-drop-earrings solitaire-drop-huggies', 'prism-cluster-studs-silver prism-emerald-cut-hoops prism-pear-drop-hoops lilac-flutter-studs', 'lilac-flutter-studs petal-flower-studs mint-pear-drop-earrings clover-drop-earrings prism-cluster-studs-silver', 'fish-drop-earrings aqua-heart-drops-silver clover-drop-earrings cascade-pear-drop-earrings', 'monochrome-enamel-hoops woven-gold-hoops brushed-gold-huggies bold-dome-huggies', 'open-heart-huggie-drops heart-solitaire-huggies pave-open-heart-studs heart-solitaire-drop-studs brushed-gold-huggies', 'pave-open-heart-studs open-heart-huggie-drops molten-heart-studs heart-solitaire-huggies', 'pave-teardrop-dome-earrings facet-dome-drops slim-pave-huggies bold-nocturne-drops',
 # necklaces
 'asscher-solitaire-pendant round-solitaire-pendant lumiere-oval-solitaire-pendant cushion-bezel-pendant petite-pear-solitaire-necklace', 'molten-solitaire-pendant molten-crystal-pendant-petite cushion-bezel-pendant soleil-petal-pendant', 'petite-pear-solitaire-necklace dewdrop-bezel-necklace bow-pear-drop-necklace lumiere-oval-solitaire-pendant v-bar-teardrop-necklace', 'dewdrop-bezel-necklace petite-pear-solitaire-necklace round-solitaire-pendant asscher-solitaire-pendant', 'serpentine-whisper-chain cushion-bezel-pendant asscher-solitaire-pendant marquise-drop-choker',
 'baguette-tennis-necklace marquise-riviere-necklace lumiere-oval-necklace pear-fringe-wave-necklace clover-garland-necklace', 'marquise-riviere-necklace pear-fringe-wave-necklace baguette-tennis-necklace marquise-layering-set', 'pear-fringe-wave-necklace marquise-riviere-necklace seven-stone-station-necklace baguette-tennis-necklace', 'seven-stone-station-necklace heartline-paperclip-necklace pear-fringe-wave-necklace marquise-layering-set',
 'bold-nocturne-chain toggle-link-chain duo-link-necklace heartline-paperclip-necklace', 'toggle-link-chain bold-nocturne-chain duo-link-necklace charm-box-chain', 'charm-box-chain toggle-link-chain serpentine-whisper-chain v-bar-teardrop-necklace', 'duo-link-necklace bold-nocturne-chain toggle-link-chain two-tone-heart-snake-chain',
 'clover-drop-pendant-necklace clover-garland-necklace bow-pear-drop-necklace soleil-petal-pendant', 'clover-garland-necklace clover-drop-pendant-necklace baguette-tennis-necklace pearl-legacy-necklace', 'soleil-petal-pendant clover-drop-pendant-necklace molten-solitaire-pendant pearl-crescent-pendant', 'petite-heart-trio-necklace heartline-paperclip-necklace twin-heart-necklace two-tone-heart-snake-chain bow-and-heart-gift-set', 'heartline-paperclip-necklace petite-heart-trio-necklace two-tone-heart-snake-chain seven-stone-station-necklace', 'two-tone-heart-snake-chain petite-heart-trio-necklace heartline-paperclip-necklace duo-link-necklace',
 'pearl-legacy-necklace pearl-crescent-pendant petite-pearl-chain baroque-pearl-lariat pearl-heart-layered-necklace', 'pearl-crescent-pendant pearl-legacy-necklace petite-pearl-chain soleil-petal-pendant', 'prism-pear-drop-necklace petite-pear-solitaire-necklace clover-garland-necklace bow-pear-drop-necklace', 'marquise-drop-choker marquise-layering-set serpentine-whisper-chain v-bar-teardrop-necklace', 'marquise-layering-set marquise-drop-choker marquise-riviere-necklace seven-stone-station-necklace', 'bow-pear-drop-necklace petite-pear-solitaire-necklace bow-and-heart-gift-set petite-heart-trio-necklace', 'teardrop-lariat baroque-pearl-lariat marquise-layering-set v-bar-teardrop-necklace', 'round-solitaire-pendant asscher-solitaire-pendant lumiere-oval-solitaire-pendant first-light-set', 'molten-crystal-pendant-petite molten-solitaire-pendant cushion-bezel-pendant asscher-solitaire-pendant',
 # rings
 'asscher-solitaire-ring petite-pear-solitaire-ring cushion-solitaire-ring lumiere-oval-solitaire-ring marquise-molten-bar-ring', 'cushion-halo-ring vintage-halo-ring whisper-pave-band pave-wrap-ring', 'baguette-eternity-band mosaic-baguette-band verdant-eternity-band rose-verdant-band', 'pave-bypass-ring pave-zigzag-ring petite-pave-band serpent-wrap-ring chevron-whisper-ring', 'pave-wrap-ring cushion-halo-ring vintage-halo-ring silver-dome-ring', 'marquise-baguette-open-ring mixed-cut-quartet-ring triad-two-finger-ring twin-cluster-open-ring marquise-molten-bar-ring', 'mixed-cut-quartet-ring mosaic-baguette-band marquise-baguette-open-ring twin-cluster-open-ring', 'mosaic-baguette-band mixed-cut-quartet-ring baguette-eternity-band pave-bypass-ring',
 'droplet-open-ring granule-dome-ring tubogas-dome-ring molten-wave-oval-ring', 'granule-dome-ring droplet-open-ring tubogas-dome-ring chain-drop-dome-ring', 'tubogas-dome-ring mesh-band-ring watch-link-ring droplet-open-ring', 'mesh-band-ring watch-link-ring tubogas-dome-ring star-point-band', 'watch-link-ring mesh-band-ring tubogas-dome-ring star-point-band roman-numeral-trio-ring', 'star-point-band linked-trio-ring mesh-band-ring roman-numeral-trio-ring', 'linked-trio-ring star-point-band chain-drop-dome-ring roman-numeral-trio-ring', 'chain-drop-dome-ring linked-trio-ring tubogas-dome-ring granule-dome-ring',
 'molten-wave-oval-ring marquise-molten-bar-ring asscher-solitaire-ring droplet-open-ring', 'marquise-molten-bar-ring molten-wave-oval-ring marquise-baguette-open-ring petite-pear-solitaire-ring', 'verdant-eternity-band rose-verdant-band baguette-eternity-band', 'rose-verdant-band verdant-eternity-band serpent-wrap-ring baguette-eternity-band', 'blush-cluster-ring lilac-papillon-ring halo-curve-ring pearl-ribbon-ring', 'pearl-ribbon-ring blush-cluster-ring petite-pear-solitaire-ring lilac-papillon-ring', 'halo-curve-ring marquise-baguette-open-ring blush-cluster-ring twin-cluster-open-ring', 'chevron-whisper-ring pave-zigzag-ring petite-pave-band pave-bypass-ring', 'serpent-wrap-ring pave-bypass-ring pave-zigzag-ring rose-verdant-band', 'petite-pear-solitaire-ring asscher-solitaire-ring marquise-molten-bar-ring marquise-baguette-open-ring', 'lilac-papillon-ring blush-cluster-ring baguette-eternity-band', 'triad-two-finger-ring marquise-baguette-open-ring twin-cluster-open-ring', 'twin-cluster-open-ring mixed-cut-quartet-ring triad-two-finger-ring', 'vintage-halo-ring cushion-halo-ring whisper-pave-band', 'silver-dome-ring granule-dome-ring pave-wrap-ring droplet-open-ring',
]
def like(h):
    s = collections.Counter(); why = {}
    for lines, a, b in ((LIKE, 60, 1), (ALIKE, 30, 1)):
        for l in lines:
            l = l.split(); assert all(x in PLACE for x in l), [x for x in l if x not in PLACE]; assert len({PLACE[x] for x in l}) == 1, l
            if h not in l: continue
            i = l.index(h)
            for j, x in enumerate(l):
                if x == h: continue
                v = a - (j if i == 0 else abs(i - j)) + (8 if i == 0 and a == 30 else 0)
                if v > s[x]: s[x] = v
                if a == 60: why[x] = 1
    for i, x in enumerate(M[h].get('like') or []):
        if PLACE[x] == PLACE[h] and x not in s: s[x] = 8 - i
    order = [x for x, _ in sorted(s.items(), key=lambda t: (-t[1], O.index(t[0])))]
    return [('=' if x in why else '') + x for x in order][:12]

if __name__ == '__main__':
    K = {}
    for u in UNITS:
        K[u] = kin(u)
        if '~' in u: K.setdefault(base(u), {})
    for h in O: K[h]['like'] = like(h)
    json.dump(K, open('app3/src/kin.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    # what is thin, with what can be had today
    ok = lambda x: not M[base(x.lstrip('=+'))].get('out') and not M[base(x.lstrip('=+'))].get('pre')
    thin = []
    for u in UNITS:
        n = {p: [x for x in K[u][p] if ok(x) and x[0] in '=+'] for p in K[u] if p != 'like'}
        few = [p for p, l in n.items() if not l]; every = {p: len([x for x in K[u][p] if ok(x)]) for p in n}
        if sum(map(len, n.values())) < 3 or min(v for p, v in every.items()) < 4: thin.append((u, {p: len(l) for p, l in n.items()}, every))
    print(len(K), 'entries;', len(UNITS), 'pieces and colours'); print('thin:', len(thin)); [print('  ', *t) for t in thin]
    fl = [(h, len([x for x in K[h]['like'] if ok(x)])) for h in O]; print('like it, fewer than 4:', [x for x in fl if x[1] < 4])
    two = sum(any(ok(x) and x[0] == '=' for p in K[u] if p != 'like' for x in K[u][p]) for u in UNITS); print('with something of the same design:', two)
