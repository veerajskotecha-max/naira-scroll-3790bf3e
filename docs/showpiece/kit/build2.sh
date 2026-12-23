#!/bin/bash
# Builds the look as it stands in the working copy, in a folder of its own (S/shipbuild), so the working copy can go on being edited.
# Log: study/shipbuild.txt, ending with "exit N". Stops before building when the copy is not the same as the working copy.
S=/tmp/claude-0/s/306294283071/scratchpad; LOG=$S/study/shipbuild.txt
PARTS="src public scripts index.html package.json vite.config.ts tailwind.config.ts tsconfig.json tsconfig.app.json tsconfig.node.json postcss.config.js"
: > $LOG
for p in $PARTS; do [ -e $S/look/$p ] || { echo "missing $p" >> $LOG; continue; }; rm -rf $S/shipbuild/$p; cp -a $S/look/$p $S/shipbuild/$p; diff -rq $S/look/$p $S/shipbuild/$p >> $LOG || { echo "copy differs: $p" >> $LOG; echo "exit 9" >> $LOG; exit 9; }; done
echo "copied $(cd $S/look && git rev-parse --short HEAD) with $(cd $S/look && git status --short | wc -l) changed files" >> $LOG
cd $S/shipbuild && PRERENDER_PORT=${1:-4185} npm run build >> $LOG 2>&1; echo "exit $?" >> $LOG
