"""The stone, or the opening, the camera goes into on every piece: outlines traced on the shop's own photos (shares of the photo).
   cut: a stone with facets. skin: a polished face that mirrors her. Neither: an opening, she stands behind it. roll: the camera turns by that much on the way."""
from doors import DOOR as OLD, oval
P='hi/full_%s-macro.jpg'
NAVY=[(.2165,.5735),(.262,.5665),(.276,.5895),(.2855,.606),(.2865,.6225),(.295,.6295),(.3035,.628),(.3035,.715),(.2965,.731),(.2875,.737),(.2865,.7425),(.2475,.748),(.2385,.7455),(.2225,.7435),(.2195,.7215),(.2165,.70),(.2165,.6355),(.2275,.6395),(.24,.6345),(.2455,.6255),(.2405,.6165),(.231,.6035)]
FAM={k:f'hi/full_{h}__macro.jpg' for k,h in dict(navy='navy-baguette-bracelet',rouge='rouge-baguette-bracelet',pink='pink-baguette-bracelet',amethyst='amethyst-baguette-bracelet',noir='noir-baguette-bracelet',crystal='crystal-baguette-bracelet',silver='crystal-baguette-bracelet-silver').items()}
o=lambda k:OLD[k]['clip']
DOOR={k:dict(photo=f,clip=NAVY,kind='cut') for k,f in FAM.items()}|{
'emerald-carre-bracelet':dict(clip=o('emerald-carre-bracelet'),kind='cut',roll=0),
'petite-bow-studs':dict(clip=o('petite-bow-studs'),kind='cut'),
'prism-pear-drop-hoops':dict(clip=o('prism-pear-drop-hoops'),kind='cut'),
'lilac-papillon-ring':dict(clip=o('lilac-papillon-ring'),kind='cut'),
'emerald-deco-hoops':dict(photo='hi/emerald-deco-hoops__still2.jpg',clip=[(.6555,.5245),(.664,.5265),(.69,.531),(.715,.5365),(.7215,.5395),(.7215,.55),(.711,.572),(.7005,.597),(.6965,.604),(.67,.5995),(.64,.593),(.6155,.5875),(.6125,.581),(.6235,.561),(.6345,.5405),(.6385,.5385),(.6475,.5395),(.6535,.536),(.6555,.531)],kind='cut'),
'pearl-legacy-necklace':dict(photo='hi/pearl-legacy-necklace__macro2.jpg',clip=[(.435,.611),(.455,.613),(.47,.622),(.48,.635),(.487,.652),(.497,.675),(.507,.70),(.518,.725),(.531,.75),(.541,.77),(.5445,.787),(.541,.806),(.531,.823),(.515,.838),(.495,.852),(.475,.864),(.455,.875),(.437,.884),(.42,.8885),(.40,.8885),(.385,.885),(.37,.877),(.355,.868),(.342,.855),(.332,.84),(.322,.82),(.314,.80),(.3075,.78),(.3015,.755),(.297,.735),(.2985,.715),(.304,.698),(.312,.68),(.322,.662),(.335,.65),(.35,.6425),(.365,.639),(.376,.634),(.39,.622),(.405,.614),(.42,.611)],kind='skin'),
'two-tone-heart-snake-chain':dict(clip=o('two-tone-heart-snake-chain'),kind='skin'),
'monochrome-enamel-hoops':dict(clip=o('monochrome-enamel-hoops'),kind='skin'),
'molten-panel-bracelet':dict(photo='hi/molten-panel-bracelet__still.jpg',clip=[(.545,.205),(.505,.22),(.49,.25),(.477,.28),(.465,.31),(.457,.34),(.447,.37),(.437,.385),(.434,.42),(.424,.445),(.424,.48),(.422,.52),(.421,.555),(.432,.585),(.434,.61),(.447,.635),(.455,.655),(.48,.68),(.49,.672),(.505,.655),(.51,.64),(.54,.61),(.545,.595),(.565,.565),(.578,.55),(.585,.525),(.585,.49),(.60,.455),(.605,.42),(.607,.385),(.609,.35),(.605,.32),(.60,.285),(.588,.25),(.572,.225),(.56,.21)]),
**{k:{a:b for a,b in OLD[k].items() if a!='under'} for k in ('bold-dome-huggies','bold-nocturne-drops','heart-solitaire-huggies','kiss-knot-bangle')}}
# the hoop's opening as its own metal draws it (opening.py), a little further on every side; the camera goes by the first outline
import json as _j,os as _o
for k,p in (_j.load(open('opening.json')) if _o.path.exists('opening.json') else {}).items():
    if k!='bold-nocturne-drops': DOOR[k]|=dict(clear=DOOR[k].get('clear',DOOR[k]['clip']),clip=[tuple(q) for q in p])      # that link is so thick that the first outline already runs under it
for k,d in DOOR.items(): d.setdefault('photo',P%k)
