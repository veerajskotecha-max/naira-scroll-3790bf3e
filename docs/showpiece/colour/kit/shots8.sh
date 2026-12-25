#!/bin/bash
# shots8.sh: the second half of the judges' pictures of round five
cd S/trial; mkdir -p r5/s
export URL=http://127.0.0.1:4811/
(timeout 110 node mid.cjs r5/s/moving-moments-navy 390 844 navy-baguette-bracelet > r5/s/d.txt 2>&1; timeout 110 node set/moment.cjs r5/s/set-navy 390 844 navy-baguette-bracelet 4811 > r5/s/k.txt 2>&1; timeout 100 node load.cjs r5/s/slow 360 640 1600 > r5/s/l.txt 2>&1) &
(timeout 110 node bags.cjs r5/s/bags-1-2-3-pieces-360x640.jpg 360 640 navy-baguette-bracelet bold-dome-huggies pearl-legacy-necklace lilac-papillon-ring > r5/s/e.txt 2>&1; timeout 110 node set/bagrun.cjs r5/s/bag-navy 390 844 navy-baguette-bracelet 4811 > r5/s/m.txt 2>&1; timeout 60 node rails.cjs r5/s/strips-all-choices-navy.jpg 390 844 navy-baguette-bracelet > r5/s/f.txt 2>&1) &
(timeout 60 node rails.cjs r5/s/strips-all-choices-dome-picked.jpg 390 844 bold-dome-huggies picked > r5/s/g.txt 2>&1; timeout 110 node firsts.cjs r5/s/firsts-small 360 640 4811 > r5/s/h.txt 2>&1; timeout 170 node round.cjs r5/s/dome 390 844 bold-dome-huggies 1.5 > r5/s/n.txt 2>&1; timeout 110 node set/moment.cjs r5/s/set-kiss 390 844 kiss-knot-bangle 4811 > r5/s/o.txt 2>&1) &
wait
for f in d k l e m f g h n o; do echo "$f: $(tail -n 1 r5/s/$f.txt)"; done
