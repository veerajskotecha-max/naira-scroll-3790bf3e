#!/bin/bash
# r7/shots7b.sh: what is new in round seven: the drag, the light on every kind of piece, the poster of all twenty, the wrist check, the photo viewer
cd S/trial; O=r7/s; mkdir -p $O; F="-r ./r6/full.cjs"
( timeout 118 node r7/drag.cjs $O/drag-navy.jpg 390x844 navy-baguette-bracelet 4813 .82:.45:.15:.45 420 60,150,240,330,420,600,900,1400 1.5 8 > $O/4a.txt 2>&1
  timeout 118 node $F lampsee.cjs $O/light-1 390 844 navy-baguette-bracelet,crystal-baguette-bracelet-silver .35:.5,.65:.45 > $O/4b.txt 2>&1
  timeout 118 node $F lampsee.cjs $O/light-2 390 844 bold-dome-huggies,pearl-legacy-necklace .35:.5,.65:.6 > $O/4c.txt 2>&1 ) &
( timeout 118 node r7/names.cjs $O/names-at-the-end.jpg 390x844 navy-baguette-bracelet 4813 1.5 150 > $O/5b.txt 2>&1
  timeout 170 node r7/ruler.cjs $O/the-ruler-15-pieces.jpg 390x844 all 4813 1.5 5 > $O/5c.txt 2>&1
  timeout 400 node r7/posters.cjs $O/posters-all.jpg 390x844 all 4813 1 10 > $O/5a.txt 2>&1 ) &
( timeout 118 node r7/look.cjs $O/fit-navy.jpg 390x844 navy-baguette-bracelet 4813 first,fit,strips,one,two,bag3,bagfit > $O/6a.txt 2>&1
  timeout 118 node r7/look.cjs $O/fit-molten.jpg 360x640 molten-panel-bracelet 4813 first,fit > $O/6b.txt 2>&1
  timeout 118 node r6/viewer.cjs $O/photographs.jpg 390x844 navy-baguette-bracelet:0,heart-solitaire-huggies:1,lilac-papillon-ring:1,pearl-legacy-necklace:0 4813 > $O/6c.txt 2>&1 ) &
wait
for f in 4a 4b 4c 5a 5b 5c 6a 6b 6c; do echo "$f: $(tail -n 2 $O/$f.txt | tr '\n' ' ' | cut -c1-200)"; done
