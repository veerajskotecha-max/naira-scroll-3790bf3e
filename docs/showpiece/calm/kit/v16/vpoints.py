"""where to look for the jewel. crop: u,v in the square round the piece shown in q/vmask.jpg; abs: shares of the whole picture. Each inner list is one mask; all are laid together. gate: a region where only what differs from the skin counts."""
G={
 'baguette-huggies-s':dict(crop=[[(.445,.80),(.44,.93)]]),
 'fish-drop-earrings-s':dict(crop=[[(.31,.915)]]),
 'petal-flower-studs-s':dict(cropbox=[(.33,.74,.60,1.06)],most=.004,crop=[[(.42,.85)],[(.50,.86)],[(.46,.89)],[(.46,.98)],[(.41,.9)],[(.52,.9)]]),
 'baguette-tennis-necklace-s':dict(crop=[[(.5,.5)]],abs=[[(.51,.82)]],most=.03),
 'baguette-tennis-necklace-t':dict(abs=[[(.065,.109),(.45,.307),(.87,.165)]]),
 'marquise-drop-choker-s':dict(most=.02,crop=[[(.2,.42),(.05,.31)],[(.8,.42),(.95,.32)]],gate=[(.46,.56,.54,1.3)]),
 'marquise-drop-choker-t':dict(abs=[[(.3,.297),(.12,.2)],[(.7,.3),(.86,.2)]],agate=[(.46,.36,.56,.62)]),
 'bougainvillea-vine-bracelet-t':dict(most=.004,crop=[[(.5,.5)],[(.17,.29)],[(.755,.90)],[(.74,.84)]]),
 'bougainvillea-vine-bracelet-s':dict(most=.004,crop=[[(.5,.49)],[(.23,.31)],[(.66,.82)]]),
 'clover-garland-bracelet-t':dict(crop=[[p] for p in [(.34,.39),(.43,.45),(.52,.51),(.64,.57),(.73,.63),(.83,.68),(.9,.7)]]),
 'clover-garland-bracelet-s':dict(crop=[[p] for p in [(.36,.38),(.40,.42),(.49,.49),(.63,.57),(.74,.65),(.81,.69)]]),
 'droplet-open-cuff-t':dict(crop=[[(.5,.5)],[(.26,.37)]]),
 'droplet-open-cuff-s':dict(crop=[[(.5,.5)],[(.82,.44)]]),
 'kiss-knot-bangle-s':dict(abs=[[(.5,.585),(.6,.65)]]),
 'silk-mesh-cuff-t':dict(crop=[[(.57,.5)],[(.41,.42)],[(.23,.27)],[(.10,.24)],[(.155,.25)],[(.17,.29),(.15,.23)]]),
 'silk-mesh-cuff-s':dict(crop=[[(.5,.52)],[(.42,.45)],[(.31,.31)],[(.2,.29)]]),
 'droplet-open-ring-t':dict(most=.01,crop=[[(.5,.5)],[(.58,.41)]]),
 'droplet-open-ring-s':dict(crop=[[(.5,.5)],[(.4,.4)]]),
 'linked-trio-ring-t':dict(crop=[[(.77,.26)],[(.62,.68)]],gate=[(.12,.18,.86,.85)]),
 'linked-trio-ring-s':dict(most=.03,agate=[(.40,.45,.6,.75)],abs=[[(.445,.415),(.485,.45)],[(.59,.45)],[(.47,.6),(.52,.67),(.565,.58)]]),
}

G.setdefault('linked-trio-ring-t',dict(crop=[[(.5,.5)]])).setdefault('line',[]).extend([([(241.9, 208.4), (229.4, 212.2), (205.5, 212.2), (181.6, 217.0), (153.0, 223.7), (129.1, 232.3), (114.7, 239.0), (109.9, 250.5), (116.6, 263.9), (129.1, 277.2), (143.4, 286.8), (162.5, 294.4), (181.6, 299.2), (196.0, 304.0), (212.2, 306.9)],4.5),([(240.0, 270.5), (237.1, 289.7), (229.4, 308.8), (219.9, 327.9), (210.3, 339.4)],8)])
