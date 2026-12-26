#!/bin/bash
# r6/shots6.sh: the judges' pictures of round six, three browsers at a time
cd S/trial; O=r6/s; mkdir -p $O
export URL=http://127.0.0.1:4811/ FULL=1
N="node -r ./r6/full.cjs"; W=0,0.2,0.34,0.44,0.56,0.8,1.05,1.3
one() { timeout 175 $N round.cjs $O/navy 390 844 navy-baguette-bracelet 1.5 > $O/1a.txt 2>&1
  K=1.5 COLS=8 timeout 150 node see.cjs $O/way-dome 390 844 bold-dome-huggies $W > $O/1b.txt 2>&1
  timeout 120 $N set/moment.cjs $O/set-navy 390 844 navy-baguette-bracelet 4811 > $O/1c.txt 2>&1
  timeout 120 $N r6/withher.cjs $O/bag-her-navy.jpg 390x844 navy-baguette-bracelet 4811 > $O/1d.txt 2>&1
  timeout 100 node load.cjs $O/slow 360 640 1600 > $O/1e.txt 2>&1; }
two() { timeout 175 $N round.cjs $O/pearl 360 640 pearl-legacy-necklace 1.5 > $O/2a.txt 2>&1
  K=1.5 COLS=8 timeout 150 node see.cjs $O/way-two 390 844 two-tone-heart-snake-chain $W > $O/2b.txt 2>&1
  timeout 175 node firsts.cjs $O/firsts 390 844 4811 > $O/2c.txt 2>&1
  timeout 110 $N bags.cjs $O/bags-1-2-3-pieces-360x640.jpg 360 640 navy-baguette-bracelet bold-dome-huggies pearl-legacy-necklace lilac-papillon-ring > $O/2d.txt 2>&1
  timeout 60 $N rails.cjs $O/strips-all-choices-navy.jpg 390 844 navy-baguette-bracelet > $O/2e.txt 2>&1; }
three() { timeout 175 $N round.cjs $O/dome 390 844 bold-dome-huggies 1.5 > $O/3a.txt 2>&1
  K=1.5 COLS=8 timeout 150 node see.cjs $O/way-navy 390 844 navy-baguette-bracelet $W > $O/3b.txt 2>&1
  timeout 175 node firsts.cjs $O/firsts-small 360 640 4811 > $O/3c.txt 2>&1
  timeout 60 $N rails.cjs $O/strips-all-choices-dome-picked.jpg 390 844 bold-dome-huggies picked > $O/3d.txt 2>&1
  timeout 120 $N set/moment.cjs $O/set-kiss 390 844 kiss-knot-bangle 4811 > $O/3e.txt 2>&1; }
one & two & three & wait
for f in 1a 1b 1c 1d 1e 2a 2b 2c 2d 2e 3a 3b 3c 3d 3e; do echo "$f: $(tail -n 1 $O/$f.txt | cut -c1-160)"; done
