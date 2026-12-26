#!/bin/bash
# r8/shots8c.sh: only what the bag's rows, the seam and the light changed
cd S/trial; O=r8/s; export URL=http://127.0.0.1:4813/ FULL=1; N="node -r ./r6/full.cjs -r ./r7/swift.cjs"
timeout 185 $N round.cjs $O/navy 390 844 navy-baguette-bracelet 1.5 > $O/1a.txt 2>&1 &
( timeout 185 $N round.cjs $O/pearl 360 640 pearl-legacy-necklace 1.5 > $O/2a.txt 2>&1; timeout 110 $N bags.cjs $O/bags-1-2-3-pieces-360x640.jpg 360 640 navy-baguette-bracelet bold-dome-huggies pearl-legacy-necklace lilac-papillon-ring > $O/2d.txt 2>&1 ) &
timeout 185 $N round.cjs $O/dome 390 844 bold-dome-huggies 1.5 > $O/3a.txt 2>&1 &
wait
for f in 1a 2a 2d 3a; do echo "$f: $(tail -n 1 $O/$f.txt | cut -c1-160)"; done
