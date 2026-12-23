#!/bin/bash
cd /tmp/claude-0/s/306294283071/scratchpad/look
L=/tmp/claude-0/s/306294283071/scratchpad/study/full
mkdir -p $L
( npx vitest run --maxWorkers=1 --shard=1/2 > $L/a.txt 2>&1; echo "half A exit $?" ) &
( npx vitest run --maxWorkers=1 --shard=2/2 > $L/b.txt 2>&1; echo "half B exit $?" ) &
( npx tsc --noEmit -p tsconfig.app.json > $L/t.txt 2>&1; echo "types exit $?"; npx eslint $( (git diff --name-only --diff-filter=d origin/main -- '*.ts' '*.tsx'; git ls-files -o --exclude-standard -- '*.ts' '*.tsx') | sort -u) > $L/l.txt 2>&1; echo "lint exit $?" ) &
wait
grep -hE "FAIL|Tests |Test Files " $L/a.txt $L/b.txt
npm run build > $L/build.txt 2>&1; echo "build exit $?"
grep -hiE "routes|prerender|error" $L/build.txt | tail -5
git checkout -- public/sitemap.xml; git status --short
