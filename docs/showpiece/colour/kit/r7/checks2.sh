cd S/trial
S="node -r ./r7/swift.cjs"; export URL=http://127.0.0.1:4813/
( $S nine.cjs 4813 > r7/log/nine.txt 2>&1; $S r6/bagall.cjs r7/ck/bagall390.jpg 390x844 all 4813 10 > r7/log/bagall390.txt 2>&1 ) &
( node r7/ways.cjs 4813 > r7/log/ways.txt 2>&1; $S r6/bagall.cjs r7/ck/bagall360.jpg 360x640 all 4813 10 > r7/log/bagall360.txt 2>&1 ) &
( node r7/posters.cjs r7/ck/pall390.jpg 390x844 all 4813 1 10 > r7/log/posters390.txt 2>&1; node r7/posterstop.cjs navy-baguette-bracelet 390x844 4813 > r7/log/stop1.txt 2>&1; node r7/posterstop.cjs pearl-legacy-necklace 360x640 4813 > r7/log/stop2.txt 2>&1 ) &
wait
