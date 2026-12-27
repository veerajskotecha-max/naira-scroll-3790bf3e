# one-time edits after round 10 (do not re-run)
import re
S='S/'; C=S+'next/src/components/calm/'
def ed(f,*P):
    s=open(f).read()
    for a,b in P: assert s.count(a)==1,(f,s.count(a),a[:80]); s=s.replace(a,b)
    open(f,'w').write(s)
ed(C+'Fit.tsx',
 ('export type Others = { slim?: Piece; wide?: Piece };','export type Others = { slim: Piece[]; wide: Piece[] };'),
 ('[["over", less, slim], ["just", just, piece], ["apart", more, wide]] as const).map(([ends, say, p]) => {','[["over", less, slim], ["just", just, null], ["apart", more, wide]] as const).map(([ends, say, others]) => {'),
 ('''                      (p === piece ? (
                        <p className="ca-fit__so">This one fits you.</p>
                      ) : p ? (
                        <button type="button" className="ca-fit__so" onClick={() => onOpen(p)}>
                          <Cut piece={p} small />
                          <span>
                            Too {ends === "over" ? "large" : "small"} for you. This one fits:
                            <u>
                              {linesOf(p).name}
                              {p.check && `, ${p.fits![0].toLowerCase()}${p.fits!.slice(1)}`}
                            </u>
                          </span>
                        </button>
                      ) : (
''','''                      (!others ? (
                        <p className="ca-fit__so">This one fits you.</p>
                      ) : others.length ? (
                        <>
                          <p className="ca-fit__so">Too {ends === "over" ? "large" : "small"} for you. These are made for {ends === "over" ? "slimmer" : "larger"} wrists:</p>
                          {others.map((p) => (
                            <button key={p.handle} type="button" className="ca-fit__so" onClick={() => onOpen(p)}>
                              <Cut piece={p} small />
                              <span>
                                <u>{linesOf(p).name}</u>
                                {p.fits}
                              </span>
                            </button>
                          ))}
                        </>
                      ) : (
'''))
ed(C+'Story.tsx',
 ('/** The one for a larger wrist. */ wider?: Piece; onFit','/** Those for a larger wrist, the closest first. */ wider?: Piece[]; onFit'),
 ('''      {wider && onOpen && (
        <p className="ca-small">
          Larger wrist?{" "}
          <button type="button" className="ca-link" onClick={() => onOpen(wider)}>
            {linesOf(wider).name}
          </button>{" "}
          {wider.check && wider.fits ? wider.fits.replace(/^F/, "f") : "is flexible and slips over the hand"}
        </p>
      )}
''','''      {!!wider?.length && onOpen && (
        <p className="ca-small ca-wider">
          Larger wrist?
          {wider.map((p) => (
            <span key={p.handle}>
              <button type="button" className="ca-link" onClick={() => onOpen(p)}>
                {linesOf(p).name}
              </button>
              {/[\\d.]+(?= cm)/.test(p.fits ?? "") ? `, up to ${/[\\d.]+(?= cm)/.exec(p.fits!)![0]} cm` : ", flexible, any wrist"}
            </span>
          ))}
        </p>
      )}
'''),
 ('/** She has come here by its name at the top. */ show?: boolean }) => {','/** She has come here by its name at the top. */ show?: boolean; /** On a computer its details stand there in the open. */ plain?: boolean }) => {'),
 ('export const Know = ({ piece, asks, show }:','export const Know = ({ piece, asks, show, plain }:'),
 ('''  const day = dayFor(usePin());
  return (
  <section className="ca-know" aria-label="More about it">
    <Fold title="Details" say={piece.made} show={show}>
      <p>{piece.about}</p>
      <dl>
        {(piece.details ?? []).map((d) => {
          const i = d.indexOf(": ");
          return (
            <div key={d}>
              <dt>{d.slice(0, i)}</dt>
              <dd>{d.slice(i + 2)}</dd>
            </div>
          );
        })}
      </dl>
    </Fold>
''','''  const day = dayFor(usePin());
  const details = (
    <>
      <p>{piece.about}</p>
      <dl>
        {(piece.details ?? []).map((d) => {
          const i = d.indexOf(": ");
          return (
            <div key={d}>
              <dt>{d.slice(0, i)}</dt>
              <dd>{d.slice(i + 2)}</dd>
            </div>
          );
        })}
      </dl>
    </>
  );
  return (
  <section className="ca-know" data-plain={plain || undefined} aria-label="More about it">
    {plain ? (
      <>
        <h2 className="ca-h">Details</h2>
        <div className="ca-fold__in">{details}</div>
      </>
    ) : (
      <Fold title="Details" say={piece.made} show={show}>
        {details}
      </Fold>
    )}
'''))
ed(C+'Trust.tsx',('''          See which one fits
        </button>
        <br />A wrong size cannot be exchanged.
''','''          See which one fits
        </button>
'''))
ed(C+'Page.tsx',
 ('wider={piece.check && othersOf(piece).wide}','wider={now.check && othersOf(now).wide}'),
 ('{piece.out && <em>Sold out</em>}','{piece.out && <em className="ca-gone">Sold out</em>}'),
 ('{lower(now.measure ?? now.fits)}\n','{wide ? indian(lower(now.measure ?? now.fits)!) : lower(now.measure ?? now.fits)}\n'),
 ('''          </button>
        )}
      </p>
      {gone ? (''','''          </button>
        )}
        {strict && !piece.out && <strong className="ca-strict">A wrong size cannot be exchanged</strong>}
      </p>
      {gone ? ('''),
 ('''  const { name, metal } = linesOf(now);
''','''  const { name, metal } = linesOf(now);
  /* It comes in sizes, and a wrong one stays with her: said where she decides. */
  const strict = piece.place === "hand" && !!(piece.sized || now.check || /\\d/.test(now.fits ?? "") || ring >= 0);
'''),
 ('''              {size}
              <div>
                {lasts}
                {know}
              </div>''','''              <div>
                {size}
                {lasts}
              </div>
              {know}'''),
 ('<Know key={page} piece={piece} asks={asks} show={shows} />','<Know key={page} piece={piece} asks={asks} show={shows} plain={wide} />'))
ed(C+'Tile.tsx',
 ('import { canBe, holds, linesOf, Pic, Price } from "./bits";','import { canBe, holds, INDIAN, linesOf, Pic, Price } from "./bits";'),
 ('/** Puts a piece in the bag without leaving the page','''/** What a computer has room for besides: the Indian ring sizes, and of everything else how large it is. */
export const moreOf = (piece: Piece) => {
  if (piece.out || piece.pre) return null;
  const us = (a: string, b: string) => `Indian ${INDIAN[`US ${a}`]} to ${INDIAN[`US ${b}`]}`;
  const adjusts = piece.size?.match(/^adjusts, US (\\d) to (\\d)/);
  if (adjusts) return `, ${us(adjusts[1], adjusts[2])}`;
  const sizes = piece.choice?.find((c) => c.name === "Size")?.of.map((o) => o.say.replace("US ", ""));
  if (sizes) return `US ${sizes[0]} to ${sizes.at(-1)}, ${us(sizes[0], sizes.at(-1)!)}`;
  return noteOf(piece) ? null : piece.measure?.replace(/^[a-z]/, (c) => c.toUpperCase()) ?? null;
};

/** Puts a piece in the bag without leaving the page'''),
 ('''        {note && <small>{note}</small>}
''','''        {(note || extra) && (
          <small data-extra={!note || undefined}>
            {note}
            {extra && (!note || extra[0] === ",") && <span>{extra}</span>}
          </small>
        )}
'''),
 ('  const note = said ?? noteOf(piece);\n','  const note = said ?? noteOf(piece);\n  const extra = said ? null : moreOf(piece);\n'))
ed(C+'calm.css',
 ('.ca-found img { flex: none; width: 76px; height: 95px; }','.ca-found img { flex: none; width: 76px; height: auto; max-height: 95px; }'),
 ('.ca-fit p.ca-fit__so { display: block; }','.ca-fit p.ca-fit__so { display: block; min-height: 0; }\n.ca-fit p.ca-fit__so + .ca-fit__so { padding-top: 2px; }'),
 ('.ca-real > .ca-small { margin-top: 4px; }','.ca-real > .ca-small { margin-top: 4px; }\n.ca-wider > span { display: block; line-height: 26px; }'),
 ('.ca-price em { margin-left: 8px; font-style: normal; }','.ca-price em { margin-left: 8px; font-style: normal; }\n.ca-price em.ca-gone { display: inline-block; margin-left: 10px; padding: 0 8px; border: 1px solid var(--ink); font-size: 13px; line-height: 22px; vertical-align: 2px; }\n.ca-strict { display: block; color: var(--ink); font-weight: 400; }\n@media (max-width: 599px) and (max-height: 739px) { .ca-first__foot .ca-strict { display: none; } }\n.ca-tile small > span, .ca-tile small[data-extra] { display: none; }'),
 ('  .ca-pairs[data-one] > div:first-child { display: none; }\n','  .ca-pairs .ca-know[data-plain] { border-top: 0; }\n  .ca-pairs .ca-know[data-plain] > .ca-h { margin-bottom: 14px; text-align: center; }\n  .ca-pairs .ca-know[data-plain] > .ca-fold__in { margin-bottom: 26px; border-bottom: 1px solid var(--line); padding-bottom: 26px; }\n  .ca-tile small > span { display: inline; }\n  .ca-tile small[data-extra] { display: block; }\n'))
T=S+'trial/app3/src/Trial.tsx'
ed(T,('''const othersOf = (p: Piece) => ({ slim: p.slim ? by.get(p.slim) : undefined, /* A flexible bangle takes any wrist its hand goes through. */ wide: by.get(p.wide ?? (p.check ? "kiss-knot-bangle" : "")) });
''','''/* For a wrist it does not fit: the one like it in the same colour and the next size, the stones that adjust, and the flexible bangle, which takes any wrist its hand goes through. */
const HUES: Record<string, RegExp> = { green: /emerald|verdant|vert-/, blue: /navy|sapphire|midnight/, red: /rouge/, pink: /pink|blush/, violet: /amethyst/, lilac: /lilac|amethyst/, clear: /crystal/, black: /noir/ };
const topOf = (p: Piece) => Number(/[–-]([\\d.]+) cm/.exec(p.fits ?? "")?.[1] ?? 0);
const othersOf = (p: Piece) => {
  if (!p.check) return { slim: [], wide: [] };
  const whole = by.get(p.of ?? p.handle)!;
  const tone = whole.choice?.flatMap((c) => c.of).find((o) => p.chosen?.startsWith(o.say))?.tone ?? Object.keys(HUES).find((t) => HUES[t].test(p.handle));
  const cut = /baguette|carre|riviere|filament|ovale/;
  const shape = cut.exec(p.handle)?.[0];
  const stones = !!shape || /lumiere/.test(p.handle);
  const like = (larger: boolean) =>
    all
      .filter((q) => stones && tone && q.check && q !== whole && !q.out && !q.pre && !q.choice && HUES[tone]?.test(q.handle) && (larger ? topOf(q) > topOf(p) : topOf(q) < topOf(p)))
      .sort((a, b) => Number(b.handle.includes(shape ?? "-")) - Number(a.handle.includes(shape ?? "-")) || Math.abs(a.price - p.price) - Math.abs(b.price - p.price))
      .slice(0, 1);
  const adjusts = pick([!stones ? "clover-garland-bracelet" : /silver$/.test(p.handle) ? "confetti-carre-bracelet-silver" : "confetti-carre-bracelet"]);
  return { slim: [...like(false), ...(stones ? adjusts : [])], wide: [...like(true), ...adjusts, ...pick(["kiss-knot-bangle"])] };
};
'''))
