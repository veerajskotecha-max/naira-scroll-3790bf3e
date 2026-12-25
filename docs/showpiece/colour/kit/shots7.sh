#!/bin/bash
# shots7.sh: the judges' pictures of round five, three browsers at a time
cd S/trial; mkdir -p r5/s
export URL=http://127.0.0.1:4811/
W=0,0.2,0.34,0.44,0.56,0.8,1.05,1.3
(timeout 170 node round.cjs r5/s/navy 390 844 navy-baguette-bracelet 1.5 > r5/s/navy.txt 2>&1; K=1.5 COLS=8 timeout 100 node see.cjs r5/s/way-dome 390 844 bold-dome-huggies $W > r5/s/a.txt 2>&1) &
(timeout 170 node round.cjs r5/s/pearl 360 640 pearl-legacy-necklace 1.5 > r5/s/pearl.txt 2>&1; K=1.5 COLS=8 timeout 100 node see.cjs r5/s/way-two 390 844 two-tone-heart-snake-chain $W > r5/s/b.txt 2>&1) &
(timeout 170 node firsts.cjs r5/s/firsts 390 844 4811 > r5/s/firsts.txt 2>&1; K=1.5 COLS=8 timeout 100 node see.cjs r5/s/way-navy 390 844 navy-baguette-bracelet $W > r5/s/c.txt 2>&1) &
wait
tail -qn 1 r5/s/*.txt
