cd S/trial
S="node -r ./r7/swift.cjs"
( $S nine.cjs 4813 > r7/log/nine.txt 2>&1; $S set/shares.cjs 4813 360x640 > r7/log/shares360.txt 2>&1 ) &
( $S hands.cjs r7/ck/hands 4813 > r7/log/hands.txt 2>&1; $S set/shares.cjs 4813 390x844 > r7/log/shares390.txt 2>&1 ) &
( node set/pinfit.cjs 4813 > r7/log/pinfit.txt 2>&1; URL=http://127.0.0.1:4813/ $S dockfit.cjs > r7/log/dockfit.txt 2>&1; URL=http://127.0.0.1:4813/ $S r6/dockfit2.cjs > r7/log/dockfit2.txt 2>&1 ) &
wait
