#!/usr/bin/env python3
"""Fills ratepage/template.html with the reviewers' scores (rate/result.json) and writes ratepage/index.html.
Nothing is typed twice: every number on the page comes from result.json."""
import json, html, sys, os
S = '/tmp/claude-0/s/306294283071/scratchpad/'
r = json.load(open(S + 'rate/result.json'))
t = open(S + 'ratepage/template.html', encoding='utf-8').read()
data = json.dumps(r, ensure_ascii=False).replace('<', '\\u003c')
assert t.count('/*DATA*/') == 1
t = t.replace('/*DATA*/', data)
for k, v in r['words'].items():
    m = '{{' + k + '}}'
    assert m in t, k
    t = t.replace(m, html.escape(v, quote=False))
assert '{{' not in t, t[t.index('{{'):][:60]
open(S + 'ratepage/index.html', 'w', encoding='utf-8').write(t)
print('index.html', len(t) // 1024, 'KB')
