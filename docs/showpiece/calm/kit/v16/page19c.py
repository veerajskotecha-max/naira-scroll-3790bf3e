D='../next/src/components/calm/'
import json
def ed(f,pairs):
    s=open(D+f).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(D+f,'w').write(s)
ed('Shots.tsx',[
 ('  is there when it makes them even. One in another colour says which. A click\n  opens the photograph.\n','  is there when it makes them even. One in another colour than she chose says\n  which; where she wears it in another colour it is left out. A click opens\n  the photograph.\n'),
 ('  const all = (piece.photos ?? []).map((p, n) => ({ ...p, n })).filter((p) => !stage || p.of !== "close");\n',
  '  const of = piece.choice?.find((c) => c.name !== "Size")?.of ?? [];\n  const named = (say?: string) => of.find((o) => o.say.toLowerCase() === say?.toLowerCase())?.say;\n  const chosen = piece.chosen?.split(", ").find(named);\n  const drawn = (src: string) => of.find((o) => o.whole?.src === src)?.say;\n  /* The colour in which most of its photographs were taken. */\n  const most = piece.photos?.map((p) => p.of === "whole" && !named(p.say) && drawn(p.src)).find(Boolean) || of[0]?.say;\n  const colour = (p: NonNullable<Piece["photos"]>[number]) =>\n    of.length < 2 || p.of === "worn" ? undefined : p.of === "more" ? named(/, in (.+)$/.exec(p.say)?.[1]) : p.of === "whole" ? named(p.say) ?? drawn(p.src) : p.of === "close" ? most : undefined;\n  const all = (piece.photos ?? [])\n    .map((p, n) => ({ ...p, n, other: colour(p) !== chosen ? colour(p) : undefined }))\n    .filter((p) => (!stage || p.of !== "close") && !(chosen && p.of === "more" && p.other));\n'),
 ('  const colours = new Set(piece.choice?.flatMap((c) => c.of.map((o) => o.say)));\n',''),
 ('            {p.of === "whole" && colours.has(p.say) && <small>{p.say}</small>}\n','            {p.other && p.of !== "more" && <small>{p.other}</small>}\n'),
])
ed('calm.css',[('.ca-found b { display: block;','.ca-found li small { display: block; line-height: 19px; }\n.ca-found b { display: block;')])
A=json.load(open('app3/src/also.json'))
for h,c in {'fish-drop-earrings':'white','marquise-drop-choker':'gold','clover-garland-bracelet':'pink','silk-mesh-cuff':'gold','droplet-open-ring':'silver','granule-dome-ring':'gold','linked-trio-ring':'gold','watch-link-ring':'gold'}.items():
    for x in A[h]:
        if ', in ' not in x['say']: x['say']+=', in '+c
json.dump(A,open('app3/src/also.json','w'),ensure_ascii=False,separators=(',',':'))
