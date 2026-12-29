# type check and build at the same time; prints only what is wrong
cd S/ship
(timeout 110 npx tsc --noEmit -p tsconfig.app.json --incremental --tsBuildInfoFile ../trial/ship/ts.info > ../trial/ship/ts.log 2>&1; head -20 ../trial/ship/ts.log | cut -c1-260; echo "types done: $(grep -c 'error TS' ../trial/ship/ts.log) errors") &
(timeout 170 npx vite build --outDir ../ship-dist --emptyOutDir > ../trial/ship/build.log 2>&1; echo "build exit $?"; grep -iE "error" ../trial/ship/build.log | head) &
wait
# the server keeps files in memory: started anew with the new build
for p in $(ps aux | grep "distserve.cjs ../ship-dist 4841" | grep -v grep | awk '{print $2}'); do kill $p; done; sleep 0.4
cd ../study && (setsid nohup node distserve.cjs ../ship-dist 4841 > ../trial/q/s4841.log 2>&1 &)
sleep 1; curl -s -o /dev/null -m 2 -w "4841 %{http_code}\n" http://127.0.0.1:4841/
