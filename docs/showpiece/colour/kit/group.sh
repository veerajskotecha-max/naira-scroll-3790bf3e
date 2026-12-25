#!/bin/bash
# group.sh: the quick checks, three at a time; each says its piece in out/g-*.txt
cd S/trial
run() { local n=$1; shift; timeout 100 "$@" > out/g-$n.txt 2>&1; echo "exit $?" >> out/g-$n.txt; }
(run held node held.cjs out/g-held.jpg 390 844 navy-baguette-bracelet; run stuck node stuck.cjs rouge-baguette-bracelet bag; run stuck2 node stuck.cjs bold-dome-huggies nobag) &
(run wide node wide.cjs 360 640 navy-baguette-bracelet pearl-legacy-necklace lilac-papillon-ring; run list node list.cjs out/g-list 390 844) &
(run count node count.cjs; run wordrace node wordrace.cjs) &
wait
for f in held stuck stuck2 wide list count wordrace; do echo "== $f"; cut -c1-300 out/g-$f.txt | tail -14; done
