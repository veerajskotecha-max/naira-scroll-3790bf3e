"""How every piece stands on its first screen: width in screens, the least it may have, which point across it stands where, turned, over the word. Used by colour.py and ground.py"""
BAG=('navy','rouge','pink','amethyst','noir','crystal','silver')
# how it stands: width in screens, the least it may have, which point across it stands where, turned, over the word
REST={k:dict(w=3.05,least=1.8,fx=0,x=-.235,tilt=-13,sink=.21) for k in BAG}|{'emerald-carre-bracelet':dict(w=1.3,least=1.05,fx=.5,x=.5),'kiss-knot-bangle':dict(w=1.35,least=1.1,fx=.5,x=.5),'lilac-papillon-ring':dict(w=1.3,least=1,fx=.5,x=.5),'bold-dome-huggies':dict(w=1.45,least=1.1,fx=.49,x=.5),
 'emerald-deco-hoops':dict(w=1.35,least=1.05,fx=1,x=1.02),'petite-bow-studs':dict(w=1.2,least=1,fx=.51,x=.5),'bold-nocturne-drops':dict(w=1.5,least=1.1,fx=.5,x=.5),'monochrome-enamel-hoops':dict(w=1.35,least=1,fx=.52,x=.5),'prism-pear-drop-hoops':dict(w=1.45,least=1.05,fx=.52,x=.5),
 'heart-solitaire-huggies':dict(w=1.45,least=1.1,fx=.47,x=.5),'two-tone-heart-snake-chain':dict(w=1.3,least=1.1,fx=.5,x=.5),'molten-panel-bracelet':dict(w=1.3,least=1.05,fx=1,x=1.02),'pearl-legacy-necklace':dict(w=1.5,least=1.2,fx=.5,x=.5,tilt=25)}
NEW={'bold-dome-huggies':dict(lap=.5),'prism-pear-drop-hoops':dict(lap=.8,w=1.5),'monochrome-enamel-hoops':dict(lap=.4),'heart-solitaire-huggies':dict(lap=1.1,w=1.5),'emerald-deco-hoops':dict(lap=1.5),'molten-panel-bracelet':dict(lap=1.3),
 'emerald-carre-bracelet':dict(lap=.95,w=1.4),'kiss-knot-bangle':dict(lap=1.2,w=1.4),'two-tone-heart-snake-chain':dict(w=2.05,least=1.5),'bold-nocturne-drops':dict(w=1.95,least=1.3,tilt=22,lap=.3),'pearl-legacy-necklace':dict(w=1.75,least=1.35,fx=.5,x=.83,tilt=13,lap=1.15)}
for k,v in {'heart-solitaire-huggies':dict(lap=.1),'pearl-legacy-necklace':dict(w=2.0,least=1.5,fx=.5,x=.82,tilt=25,lap=.06),'prism-pear-drop-hoops':dict(lap=.14),'kiss-knot-bangle':dict(lap=.18),'molten-panel-bracelet':dict(lap=.2),'lilac-papillon-ring':dict(w=1.22,lap=.24),'two-tone-heart-snake-chain':dict(lap=.2),'bold-nocturne-drops':dict(lap=.16),'emerald-carre-bracelet':dict(lap=.2),'emerald-deco-hoops':dict(lap=.24)}.items(): REST[k]|=v
for k,v in NEW.items(): REST[k]|=v
for k,v in {'pearl-legacy-necklace':dict(w=1.42,least=1.0,fx=1,x=1.02,tilt=0,lap=1.62),'emerald-deco-hoops':dict(w=1.6,least=1.25,fx=.519,x=.462,tilt=-15,lap=.75),'molten-panel-bracelet':dict(w=2.1,least=1.25,fx=.508,x=.5,lap=3.4),
 'heart-solitaire-huggies':dict(w=1.85,least=1.2),'petite-bow-studs':dict(w=1.08,least=.95)}.items(): REST[k]|=v
# a long word is set smaller, so its letters stand lower among the claws: it is raised a little, in capitals
for k,v in {'amethyst':.34,'crystal':.2,'silver':.1}.items(): REST[k]=REST[k]|dict(up=v)
# round 5: no name is hidden by its piece, and no piece is small
for k,v in {'molten-panel-bracelet':dict(w=1.42,least=.95,fx=.508,x=.5,lap=.42),'emerald-deco-hoops':dict(w=1.98,least=1.35,fx=.519,x=.47,tilt=-15,lap=.62),'pearl-legacy-necklace':dict(lap=1.2),'bold-nocturne-drops':dict(w=1.75,least=1.2,lap=.72)}.items(): REST[k]=REST[k]|v
# round 6: two hoops open with their own close-ups, and the word stands inside them. sink is how far below the piece's highest point the word stands, so it keeps its place at every width
REST['emerald-deco-hoops']=dict(w=1.32,least=1.1,fx=.51,x=.5,sink=(.386-.1113)*1.32)
REST['molten-panel-bracelet']=dict(w=1.5,least=1.1,fx=.47,x=.5,tilt=-5,sink=(.343-.0983)*1.5)
REST['pearl-legacy-necklace']=REST['pearl-legacy-necklace']|dict(fx=.45,x=.5)
# the dearest piece: its word stands on clean plaster, and the strand rises before its foot
REST['pearl-legacy-necklace']=REST['pearl-legacy-necklace']|dict(lap=.42,w=1.36,least=.95)
# round 7: these two words lay on the metal. Now the whole piece stands before its word: the hoop's far side before its foot, and the drop hangs from its name, all three links of it
REST['emerald-deco-hoops']=dict(w=1.27,least=1.0,fx=.505,x=.5,lap=.35)
REST['bold-nocturne-drops']=dict(w=1.9,least=1.2,fx=.297,x=.5,tilt=34,lap=.32)
# round 8: only sharp metal stands before a word. The blurred pearls and the second hoop pass behind it, so both words stand lower, between what is near and what is far
REST['pearl-legacy-necklace']=REST['pearl-legacy-necklace']|dict(lap=1.1)
REST['emerald-deco-hoops']=REST['emerald-deco-hoops']|dict(lap=.84)
