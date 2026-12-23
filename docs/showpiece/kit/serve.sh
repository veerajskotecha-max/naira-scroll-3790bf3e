#!/bin/bash
# Starts the preview on this machine only, runs each argument as its own command side by side, then stops the preview it started.
cd /tmp/claude-0/s/306294283071/scratchpad/look
npx vite --port 8098 --strictPort --host 127.0.0.1 > /tmp/claude-0/s/306294283071/scratchpad/study/vite.log 2>&1 &
V=$!
for i in $(seq 1 60); do curl -s -o /dev/null http://127.0.0.1:8098/ && break; sleep 0.5; done
cd /tmp/claude-0/s/306294283071/scratchpad/study
P=(); for c in "$@"; do bash -c "$c" & P+=($!); done
for p in "${P[@]}"; do wait $p || echo "a part failed: $p"; done
pkill -P $V 2>/dev/null; kill $V 2>/dev/null; wait $V 2>/dev/null; echo stopped
