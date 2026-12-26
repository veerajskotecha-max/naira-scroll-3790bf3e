# The facts pinned to each piece on its ruler, all from the shop's own details. Points are shares of the cut-out, lines are dots of the screen; `room` is what the upright ones need above it.
import json
CM=62; LINE=19
def up(x,y,by,say,to=None,n=1): return dict(at=[x,y],go='up',by=by,**({'to':to} if to else {}),say=say),n
def right(x,y,by,say): return dict(at=[x,y],go='right',by=by,say=say),0
def left(x,y,by,say): return dict(at=[x,y],go='left',by=by,say=say),0
def baguette(stone,metal='Gold coated, a claw at every corner'):
    return [up(.503,.045,18,'Fold over clasp'),up(.152,.2,86,metal),up(.53,.87,66,stone,'mid',2)]
BAG={'navy':'Deep navy blue','rouge':'Deep red','pink':'Soft pink','amethyst':'Violet purple','noir':'Black','crystal':'Clear'}
PINS={f'{k}-baguette-bracelet':baguette(f'{c} cubic zirconia, each about 5 × 2.5 mm') for k,c in BAG.items()}
PINS['crystal-baguette-bracelet-silver']=baguette('Clear cubic zirconia, each about 5 × 2.5 mm','Rhodium coated, a claw at every corner')
PINS|={
 'emerald-carre-bracelet':[up(.46,.07,18,'Fold over clasp'),up(.118,.36,86,'Each stone in its own four claws'),up(.555,.82,25,'Green cubic zirconia, not emerald, each about 4 mm','mid',2)],
 'kiss-knot-bangle':[up(.2,.1,24,'Flexible ribbed coil, slips over the hand'),up(.5,.78,42,'Its two ends cross under one polished X','mid',2)],
 'molten-panel-bracelet':[right(.985,.3,18,'Oval plates in staggered rows'),right(.91,.72,38,'Rigid, it does not flex'),right(.66,.935,64,'18K gold, PVD coated')],
 'lilac-papillon-ring':[up(.16,.06,24,'Lilac micro pavé'),right(.835,.27,30,'A second outline in clear stones'),right(.985,.7,18,'Slim, plain band')],
 'bold-dome-huggies':[up(.19,.05,24,'Hinged snap, closes with a click'),right(.85,.22,46,'18K gold, PVD coated'),right(.98,.8,23,'Plain, no stones')],
 'petite-bow-studs':[up(.41,.2,26,'Small clear cubic zirconia along the ribbon'),right(.99,.42,18,'On a post, sold as a pair')],
 'prism-pear-drop-hoops':[right(.985,.16,26,'Plain polished huggie, about 8.5 mm'),right(.89,.525,32,'Raspberry pink'),right(.885,.71,32,'Lilac'),right(.89,.89,32,'Canary yellow')],
 'monochrome-enamel-hoops':[up(.135,.1,28,'One stripe black, one white, in enamel'),right(.99,.52,16,'Gold coated, polished inside')],
 'bold-nocturne-drops':[up(.41,.03,24,'Polished link on a post'),right(.99,.62,18,'Larger link, pavé set')],
 'heart-solitaire-huggies':[right(.98,.24,24,'Slim polished huggie, hinged snap'),right(.85,.78,40,'Heart cut cubic zirconia in a closed bezel')],
 'emerald-deco-hoops':[up(.17,.06,24,'Square green cubic zirconia'),right(.785,.26,56,'Clear baguettes, in pairs'),right(.975,.72,20,'Rhodium coated, on a post')],
 'pearl-legacy-necklace':[right(.128,.292,30,'Gold coated beads between the pearls'),right(.283,.47,26,'Flat baroque shell pearls, each with its own shape'),left(.43,.765,20,'Toggle clasp, worn at the front')],
 'two-tone-heart-snake-chain':[up(.312,.775,112,'Five gold coated, set with clear cubic zirconia',None,2),up(.405,.8,44,'Six rhodium coated',None,2)],
}
def room(k,p):
    h=p['real']['cm']*CM*p['whole']['ar']
    return max(0,round(-min([0]+[a['at'][1]*h-a['by']-4-LINE*n for a,n in PINS[k]])))
def give(p):
    if p['handle'] in PINS: p['pins']=[a for a,_ in PINS[p['handle']]]; p['room']=room(p['handle'],p)
    return p
if __name__=='__main__':
    f='app2/src/colour.json'; a=json.load(open(f))
    for p in a: give(p)
    json.dump(a,open(f,'w'),ensure_ascii=False,separators=(',',':')); print({p['handle']:p['room'] for p in a if p.get('pins')})
