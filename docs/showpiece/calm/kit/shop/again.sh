# restart one plain local server: bash again.sh <port> <folder beside study>
S=S
pid=$(pgrep -f "distserve.cjs $2 $1" | head -1); [ -n "$pid" ] && kill $pid; sleep 0.4
cd $S/study && (setsid nohup node distserve.cjs $2 $1 > ../trial/q/s$1.log 2>&1 < /dev/null &); sleep 1.2; curl -s -o /dev/null -w "$1 %{http_code}\n" http://127.0.0.1:$1/
