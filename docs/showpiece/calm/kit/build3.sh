#!/bin/bash
# Type check the calm page's code and build it for port 4814 (dist-calm).
S=S
mkdir -p "$S/mirror/src/components/calm"
cp "$S"/next/src/components/calm/* "$S"/mirror/src/components/calm/
(cd "$S/trial" && python3 calm/proof.py > q/proof.log)
cd "$S/trial/app3" || exit 1
npx tsc --noEmit -p ../../mirror/tsconfig.app.json 2>&1 | grep calm/
OUT=${1:-../dist-calm} npx vite build 2>&1 | grep -i "built\|error\|warn"
