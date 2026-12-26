"""The gaps between the stones of the baguette close-up, which all seven colours share: ten lines of nine points, read by eye off an enlarged photo with a grid (r7/ck/gaps*.png).
Every line has the same nine points: far above, where two frames meet at the top, along the arm, the claw, under the claw, twice along the rail, the lower claw, far below.
Shares of the photo. The first and the last line lie outside it."""
LINES=[
 [(-.03,.35),(-.03,.585),(-.03,.605),(-.03,.64),(-.03,.66),(-.03,.69),(-.03,.725),(-.03,.75),(-.03,1)],
 [(.0925,.35),(.0925,.585),(.0935,.605),(.0955,.64),(.0965,.66),(.0985,.69),(.1005,.725),(.1015,.75),(.1015,1)],
 [(.189,.34),(.189,.575),(.1935,.595),(.198,.625),(.1988,.642),(.2003,.68),(.2025,.72),(.2075,.75),(.2085,1)],
 [(.2795,.32),(.2795,.556),(.295,.582),(.3068,.607),(.3062,.628),(.3055,.665),(.3062,.705),(.3105,.735),(.312,1)],
 [(.3675,.30),(.3675,.543),(.386,.565),(.4035,.590),(.4015,.604),(.400,.645),(.4015,.690),(.408,.708),(.409,1)],
 [(.4497,.27),(.4497,.5185),(.476,.540),(.5005,.565),(.4955,.577),(.4925,.620),(.4938,.667),(.501,.688),(.502,1)],
 [(.525,.23),(.525,.487),(.554,.507),(.5835,.530),(.579,.543),(.5755,.590),(.5755,.642),(.582,.662),(.584,1)],
 [(.5905,.20),(.5905,.4525),(.626,.4715),(.6605,.4955),(.6565,.5085),(.6525,.550),(.6508,.602),(.6595,.619),(.662,1)],
 [(.6485,.15),(.6485,.417),(.688,.431),(.7265,.454),(.723,.467),(.7195,.505),(.716,.560),(.7272,.573),(.729,1)],
 [(.6975,.12),(.6975,.376),(.743,.384),(.7855,.406),(.782,.421),(.7785,.460),(.7762,.517),(.7828,.531),(.785,1)],
 [(.7335,.08),(.7335,.3345),(.785,.339),(.8315,.364),(.8275,.377),(.8225,.415),(.820,.459),(.8265,.478),(.83,1)],
 [(.80,0),(.80,.26),(.86,.30),(.92,.34),(.92,.36),(.92,.40),(.92,.45),(.92,.48),(.92,1)],
]
GAPS=[[[round(x,4),round(y,4)] for x,y in l] for l in LINES]
assert all(len(l)==9 for l in GAPS)
if __name__=='__main__':
    import sys; sys.path.insert(0,'py')
    from PIL import Image, ImageDraw
    names=['navy','rouge','pink','amethyst','noir','crystal','silver']; ims=[Image.open(f'app2/public/p/{n}-jewel.webp').convert('RGBA') for n in names]; W=ims[0].width
    o=Image.new('RGBA',(W,W),(120,126,132,255))
    for k in range(len(GAPS)-1):                                    # every stone in another colour, along the lines
        m=Image.new('L',(W*2,W*2)); ImageDraw.Draw(m).polygon([(x*W*2,y*W*2) for x,y in GAPS[k]+GAPS[k+1][::-1]],fill=255); m=m.resize((W,W),Image.LANCZOS)
        l=Image.new('RGBA',(W,W),(120,126,132,255)); l.alpha_composite(ims[k%7]); o.paste(l,(0,0),m)
    o.convert('RGB').crop((0,int(.26*W),int(.9*W),int(.82*W))).resize((2000,round(2000*.56/.9)),Image.LANCZOS).save('r7/ck/gaps-all.jpg',quality=90)
