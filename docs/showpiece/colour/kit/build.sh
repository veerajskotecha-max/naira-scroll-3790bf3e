#!/bin/bash
# Type check the page's code and build it for port 4813 (dist-next).
S=S
cp "$S"/next/src/components/colour/*.ts "$S"/next/src/components/colour/*.tsx "$S"/next/src/components/colour/*.css "$S"/mirror/src/components/colour/
cd "$S/trial/app2" || exit 1
npx tsc --noEmit -p ../../mirror/tsconfig.app.json 2>&1 | grep colour/
SRC=../../next/src OUT=${1:-../dist-next} npx vite build 2>&1 | grep -i "built\|error"
