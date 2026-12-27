"""what round 9 asked of the pages, second part (once)"""
D='../next/src/components/calm/'
def ed(f,pairs):
    s=open(D+f).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(D+f,'w').write(s)
ed('Page.tsx',[
 ('  /* What the price is for. With the longest of the colours the line has no room for the tax; it stands by the offers too. */\n','  /* What the price is for. */\n'),
 ('[of, piece.out || ((of?.length ?? 0) > 18 && !wide) ? undefined : "incl. GST"]','[of, piece.out ? undefined : "incl. GST"]'),
])
ed('Trust.tsx',[
 ('import { deliveryRangeFromNow','import { PREPAID_RATE } from "@/lib/prepaid";\nimport { deliveryRangeFromNow'),
 ('<Sure icon="cash" title="Cash on delivery" say="On most pincodes" />','<Sure icon="cash" title="Cash on delivery" say={`Or online, ${percent(PREPAID_RATE)} off`} />'),
 ('<Sure icon="back" title="7 days if faulty" say="Repair, swap or credit" />','{/* What comes in sizes: that a wrong one stays with her is said before she buys. */}\n      <Sure icon="back" title="7 days if faulty" say={sized ? "Not for a wrong size" : "Repair, swap or credit"} />'),
 ('children?: ReactNode }) => (\n  <div className="ca-sure">','children?: ReactNode }) => {\n  const sized = piece.place === "hand" && !!(piece.sized || piece.check || piece.fits || piece.choice?.some((c) => c.name === "Size"));\n  return (\n  <div className="ca-sure">'),
 ('      </a>\n    </p>\n  </div>\n);\n\nexport default Trust;','      </a>\n    </p>\n  </div>\n  );\n};\n\nexport default Trust;'),
])
ed('All.tsx',[
 ('        <p className="ca-small ca-all__offer">\n          {(room || kind === "All") && <span>Free delivery, cash on delivery</span>}{" "}\n          <span>\n            Extra {percent(rateAt(2))} off any 2, {percent(rateAt(3))} off any 3\n          </span>{" "}\n          <span>\n            Free {rupees(CHAIN_GIFT.worth)} chain on orders from {rupees(CHAIN_GIFT.minimum)}\n          </span>\n        </p>\n',
  '        {/* On a phone what she has filtered comes first. */}\n        {(room || !chosen.length) && (\n          <p className="ca-small ca-all__offer">\n            {(room || kind === "All") && <span>Free delivery, cash on delivery</span>}{" "}\n            <span>\n              Extra {percent(rateAt(2))} off any 2, {percent(rateAt(3))} off any 3\n            </span>{" "}\n            <span>\n              Free {rupees(CHAIN_GIFT.worth)} chain on orders from {rupees(CHAIN_GIFT.minimum)}\n            </span>\n          </p>\n        )}\n'),
])
ed('Menu.tsx',[
 ('import { Cross, linesOf, looksOf, Pic, Price, want, wantedOf } from "./bits";','import { Cross, linesOf, looksOf, lower, Pic, Price, want, wantedOf } from "./bits";'),
 ('import { Help } from "./Story";\n','import { Help } from "./Story";\nimport { noteOf } from "./Tile";\n'),
 ('/** The shop\'s kinds of pieces, in large letters','/** What tells one from the next that looks like it: how many colours there are, and its size. */\nconst factOf = (p: Piece) => {\n  const n = p.choice?.find((c) => c.name !== "Size")?.of.length ?? 0;\n  const size = noteOf(p) ?? (p.pre ? undefined : p.measure);\n  const say = [n > 1 && `${n} ${/Metal|Finish/.test(p.choice!.find((c) => c.name !== "Size")!.name) ? "metals" : "colours"}`, size && (n > 1 ? lower(size) : size)].filter(Boolean).join(", ");\n  return say.replace(/^[a-z]/, (c) => c.toUpperCase());\n};\n\n/** The shop\'s kinds of pieces, in large letters'),
 ('                {(p.out || p.pre) && <em>{p.out ? "Sold out" : "Pre-order"}</em>}\n              </small>\n','                {(p.out || p.pre) && <em>{p.out ? "Sold out" : "Pre-order"}</em>}\n              </small>\n              {factOf(p) && <small>{factOf(p)}</small>}\n'),
])
ed('Story.tsx',[
 ('        WhatsApp {asks.number}\n      </a>\n    </p>\n  </footer>','        WhatsApp {asks.number}\n      </a>\n      {" or "}\n      <a className="ca-link" href="https://www.instagram.com/nairaflore/" target="_blank" rel="noopener noreferrer">\n        Instagram\n      </a>\n    </p>\n  </footer>'),
])
ed('calm.css',[
 ('.ca-found img { flex: none; width: 60px; height: 75px; }','.ca-found img { flex: none; width: 76px; height: 95px; }'),
 ('.ca .ca-found li > button { justify-content: flex-start; gap: 14px; height: 84px;','.ca .ca-found li > button { justify-content: flex-start; gap: 14px; height: 104px;'),
 ('  .ca-trail ul { display: flex; gap: 12px; }\n  .ca-parts { justify-content: center; gap: 26px; height: 52px; margin-bottom: 64px; }\n','  /* The parts of the page stand in the same place above the photographs and, later, at the top. */\n  .ca-trail ul { display: flex; gap: 12px; }\n  .ca-trail ul button { font-size: 14px; }\n  .ca-parts { justify-content: flex-end; gap: 12px; height: 52px; margin-bottom: 64px; padding: 0 calc(var(--edge) - 8px); }\n  .ca-parts > .ca-back { display: flex; align-items: center; gap: 7px; margin-right: auto; font-size: 13px; }\n  .ca-parts > .ca-back::after { content: none; }\n  .ca-parts > .ca-back svg { fill: none; stroke: currentColor; stroke-width: 1.1; }\n'),
 ('  .ca-parts button { height: 52px; line-height: 52px; }\n  .ca-parts button::after { bottom: 13px; }\n','  .ca-parts button { height: 52px; padding: 0 8px; line-height: 52px; }\n  .ca-parts button::after { left: 8px; right: 8px; bottom: 13px; }\n'),
 ('  .ca-tile b, .ca-tiles__wide b { font-size: 15px; line-height: 21px; }\n','  /* The boxes are lower than the photographs, whose piece has white above and below it: so the next row is in sight. */\n  .ca-all .ca-tile__photo, .ca-more .ca-tile__photo { aspect-ratio: .97; }\n  .ca-tile__photo > img { inset: 50% auto auto 0; height: auto; aspect-ratio: .8; translate: 0 -50%; }\n  .ca-tile b, .ca-tiles__wide b { font-size: 15px; line-height: 21px; }\n'),
 ('  .ca-more .ca-tile__photo { aspect-ratio: .8; }\n',''),
])
