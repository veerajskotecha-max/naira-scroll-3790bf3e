#!/bin/bash
# r8/shots8.sh: the judges' pictures of round eight, three browsers at a time
cd S/trial; O=r8/s; mkdir -p $O
export URL=http://127.0.0.1:4813/ FULL=1
F="-r ./r6/full.cjs"; N="node $F -r ./r7/swift.cjs"; W=0,0.2,0.34,0.44,0.56,0.8,1.05,1.3
one() { timeout 185 $N round.cjs $O/navy 390 844 navy-baguette-bracelet 1.5 > $O/1a.txt 2>&1
  K=1.5 COLS=8 timeout 150 node see.cjs $O/way-dome 390 844 bold-dome-huggies $W > $O/1b.txt 2>&1
  timeout 160 node $F r7/poster.cjs $O/poster-navy.jpg 390x844 navy-baguette-bracelet 4813 300,600,900,1100,1300,1600,2600,3500,3750,4300 1.5 > $O/1c.txt 2>&1
  timeout 120 $N r6/withher.cjs $O/bag-her-navy.jpg 390x844 navy-baguette-bracelet 4813 > $O/1d.txt 2>&1
  timeout 110 node r6/slow.cjs $O/slow.jpg page-try5 > $O/1e.txt 2>&1
  timeout 120 node set/extra.cjs $O/x-navy 390x844 navy-baguette-bracelet 4813 > $O/1f.txt 2>&1; }
two() { timeout 185 $N round.cjs $O/pearl 360 640 pearl-legacy-necklace 1.5 > $O/2a.txt 2>&1
  K=1.5 COLS=8 timeout 150 node see.cjs $O/way-two 390 844 two-tone-heart-snake-chain $W > $O/2b.txt 2>&1
  timeout 175 node firsts.cjs $O/firsts 390 844 4813 > $O/2c.txt 2>&1
  timeout 110 $N bags.cjs $O/bags-1-2-3-pieces-360x640.jpg 360 640 navy-baguette-bracelet bold-dome-huggies pearl-legacy-necklace lilac-papillon-ring > $O/2d.txt 2>&1
  timeout 60 $N rails.cjs $O/strips-all-choices-navy.jpg 390 844 navy-baguette-bracelet > $O/2e.txt 2>&1
  K=1.5 COLS=8 timeout 150 node see.cjs $O/way-pearl 390 844 pearl-legacy-necklace $W > $O/2f.txt 2>&1
  timeout 120 node set/extra.cjs $O/x-pearl 360x640 pearl-legacy-necklace 4813 > $O/2g.txt 2>&1; }
three() { timeout 185 $N round.cjs $O/dome 390 844 bold-dome-huggies 1.5 > $O/3a.txt 2>&1
  K=1.5 COLS=8 timeout 150 node see.cjs $O/way-navy 390 844 navy-baguette-bracelet $W > $O/3b.txt 2>&1
  timeout 175 node firsts.cjs $O/firsts-small 360 640 4813 > $O/3c.txt 2>&1
  timeout 60 $N rails.cjs $O/strips-all-choices-dome-picked.jpg 390 844 bold-dome-huggies picked > $O/3d.txt 2>&1
  timeout 120 $N set/moment.cjs $O/set-kiss 390 844 kiss-knot-bangle 4813 > $O/3e.txt 2>&1
  timeout 120 node set/extra.cjs $O/x-dome 390x844 bold-dome-huggies 4813 > $O/3f.txt 2>&1; }
one & two & three & wait
for f in 1a 1b 1c 1d 1e 1f 2a 2b 2c 2d 2e 2f 2g 3a 3b 3c 3d 3e 3f; do echo "$f: $(tail -n 1 $O/$f.txt | cut -c1-160)"; done
