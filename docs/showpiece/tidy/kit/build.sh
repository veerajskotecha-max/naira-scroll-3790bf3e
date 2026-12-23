#!/usr/bin/env bash
# The preview, built the way the live shop is; the site map the build rewrites is put back.
cd /tmp/claude-0/s/306294283071/scratchpad/look || exit 1
npm run build > ../study/full/build.txt 2>&1; code=$?
git checkout -q -- public/sitemap.xml
echo "pages $(find dist -name index.html | wc -l)"
echo "build exit $code" | tee -a ../study/full/build.txt
