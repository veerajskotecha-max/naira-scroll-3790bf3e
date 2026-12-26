cd S/trial
for d in 1.5 2 2.625; do
  for k in monochrome-enamel-hoops pearl-legacy-necklace kiss-knot-bangle; do timeout 60 node r7/fadeline.cjs r7/ck/fade-$k-$d.png $k 4813 $d > r7/log/fade-$k.txt & done; wait
  python3 r7/fadeline.py $d r7/ck/fade-monochrome-enamel-hoops-$d.png r7/ck/fade-pearl-legacy-necklace-$d.png r7/ck/fade-kiss-knot-bangle-$d.png
done
