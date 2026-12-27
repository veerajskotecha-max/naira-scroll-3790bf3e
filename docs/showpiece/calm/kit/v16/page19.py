"""what round 9 asked of the pages (once)"""
import re
D='../next/src/components/calm/'
def ed(f,pairs):
    s=open(D+f).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(D+f,'w').write(s)
# the parts of the page: in one place, with the way back beside them
ed('Parts.tsx',[
 ('import { useEffect, useRef, useState, type RefObject } from "react";','import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";'),
 ('and from there on at its top. The one that is being read is underlined; past the last one, `end`, none is. */\nconst Parts = ({ of, end, onGo }: { of: Part[]; end: RefObject<HTMLElement>; onGo','and from there on at its top; on a computer the way back, `back`, stays beside them. The one that is being read is underlined; past the last one, `end`, none is. */\nconst Parts = ({ of, end, back, onGo }: { of: Part[]; end: RefObject<HTMLElement>; back?: ReactNode; onGo'),
 ('aria-label="On this page">\n      {of.map','aria-label="On this page">\n      {back}\n      {of.map'),
])
ed('Page.tsx',[
 ('  const bar = <Parts of={parts} end={alike} onGo={to} />;\n  const trail = (\n    <nav className="ca-trail" aria-label="Where you are">\n      <button type="button" onClick={up}>\n        <svg viewBox="0 0 8 14" width="6" height="11" aria-hidden="true">\n          <path d="M7 1 1 7l6 6" />\n        </svg>\n        {trailed ?? ways.now}\n      </button>\n',
  '  const back = (\n    <button type="button" className="ca-back" onClick={up}>\n      <svg viewBox="0 0 8 14" width="6" height="11" aria-hidden="true">\n        <path d="M7 1 1 7l6 6" />\n      </svg>\n      {trailed ?? ways.now}\n    </button>\n  );\n  const bar = <Parts of={parts} end={alike} back={wide && back} onGo={to} />;\n  const trail = (\n    <nav className="ca-trail" aria-label="Where you are">\n      {back}\n'),
])
