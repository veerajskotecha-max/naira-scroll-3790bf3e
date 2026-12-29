# starts the servers of the new full build anew (they keep packed files in memory)
cd S/trial
for p in $(ps aux | grep -E "distserve.cjs ../ship/dist|h2.cjs ../ship/dist|prio.cjs ../ship/dist" | grep -v grep | awk '{print $2}'); do kill $p; done; sleep 0.5
(cd ../study && setsid nohup node distserve.cjs ../ship/dist 4843 > ../trial/q/s4843.log 2>&1 &)
(setsid nohup node ship/h2.cjs ../ship/dist 5843 > q/s5843.log 2>&1 &)
(setsid nohup node ship/prio.cjs ../ship/dist 5853 > q/s5853.log 2>&1 &)
sleep 1.2; echo "servers 4843 5843 5853 up"
