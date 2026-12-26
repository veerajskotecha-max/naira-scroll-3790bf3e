cd S/trial
S="node -r ./r7/swift.cjs"; export URL=http://127.0.0.1:4813/
( node r7/posters.cjs r7/ck/pall360.jpg 360x640 all 4813 1 10 > r7/log/posters360.txt 2>&1
  $S r6/trio.cjs r7/ck/trio390.jpg 390x844 navy-baguette-bracelet,bold-dome-huggies,pearl-legacy-necklace,petite-bow-studs,kiss-knot-bangle,two-tone-heart-snake-chain,lilac-papillon-ring - 4813 > r7/log/trio.txt 2>&1
  $S set/again.cjs r7/ck/again390.jpg 390x844 navy-baguette-bracelet 4813 > r7/log/again.txt 2>&1 ) &
( for k in navy-baguette-bracelet bold-dome-huggies pearl-legacy-necklace monochrome-enamel-hoops lilac-papillon-ring emerald-carre-bracelet; do $S audit.cjs r7/ck/audit/$k-390 390 844 $k 4813; done > r7/log/audit390.txt 2>&1
  for k in navy-baguette-bracelet bold-dome-huggies pearl-legacy-necklace; do $S audit.cjs r7/ck/audit/$k-360 360 640 $k 4813; done > r7/log/audit360.txt 2>&1 ) &
( node set/calm.cjs r7/ck/calm390.jpg 390x844 4813 navy-baguette-bracelet,bold-dome-huggies,pearl-legacy-necklace,two-tone-heart-snake-chain 0,.4,.8,1.2,1.66 > r7/log/calm.txt 2>&1
  for k in navy-baguette-bracelet bold-dome-huggies pearl-legacy-necklace; do node set/extra.cjs r7/ck/extra/$k 390x844 $k 4813; done > r7/log/extra.txt 2>&1
  node r6/hairline.cjs r7/ck/hair 390x844 3 4813 > r7/log/hairline.txt 2>&1; python3 r6/hairline.py r7/ck/hair 3 >> r7/log/hairline.txt 2>&1 ) &
wait
