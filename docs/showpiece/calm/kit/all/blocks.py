from fixcut import block
P={'baroque-pearl-lariat':[(.36,.3),(.42,.18),(.69,.2),(.71,.28),(.47,.4),(.45,.66),(.35,.66)],
'lumiere-oval-solitaire-pendant':[(.32,.14),(.70,.14),(.62,.48),(.59,.65),(.42,.65),(.42,.48)],
'marquise-riviere-necklace':[(.31,.22),(.69,.22),(.64,.72),(.5,.81),(.38,.72)],
'pear-baguette-duet-studs':[(.32,.28),(.67,.28),(.67,.45),(.32,.45)],
'pearl-cradle-hoops':[(.2,.28),(.8,.28),(.82,.61),(.2,.61)],
'pearl-heart-layered-necklace':[(.18,.02),(.9,.02),(.9,.3),(.6,.55),(.4,.62),(.2,.4)],
'molten-solitaire-pendant':[(.3,.2),(.74,.2),(.6,.45),(.59,.6),(.42,.6),(.42,.45)],
'blush-station-bracelet':[(.2,.15),(.64,.15),(.84,.28),(.84,.8),(.2,.8)],
'heartbead-bracelet':[(.28,.24),(.76,.24),(.76,.52),(.5,.65),(.33,.65)],
'pearl-reverie-bracelet':[(.26,.04),(.77,.04),(.77,.33),(.6,.4),(.4,.4),(.26,.33)],
'petite-pearl-chain':[(.25,.1),(.74,.1),(.66,.45),(.45,.66),(.25,.45)]}
if __name__=="__main__":
  import sys
  for k in (sys.argv[1:] or P): block(k,P[k])
