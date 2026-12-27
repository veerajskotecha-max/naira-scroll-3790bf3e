import { useEffect, useRef, useState } from "react";
import { holds, partOf, Pic } from "./bits";
import { calm } from "./film";
import { rupees } from "./sums";
import type { Piece, Reel } from "./types";

const saving = () => !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;

const Play = ({ on }: { on: boolean }) => (
  <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
    <path d={on ? "M7 4v12M13 4v12" : "M6 3.5l10 6.5-10 6.5z"} />
  </svg>
);
const Sound = ({ on }: { on: boolean }) => (
  <svg viewBox="0 0 20 20" width="19" height="19" aria-hidden="true">
    <path d="M2.5 7.5v5h3l4 3.5v-12l-4 3.5z" />
    <path d={on ? "M12.5 7.2c1.5 1.5 1.5 4.1 0 5.6M15 5c2.7 2.7 2.7 7.3 0 10" : "M12.8 7.8l4.4 4.4M17.2 7.8l-4.4 4.4"} />
  </svg>
);

/** One film with the pieces that are in it under it. It is fetched when it is about to be seen, and runs only while it is the one in sight. */
const Film = ({ own, reel, near, play, loud, held, onPlay, onLoud, onStuck, onOpen, onAdd }: { own?: Piece; reel: Reel; near: boolean; play: boolean; loud: boolean; held: Set<string>; onPlay: () => void; onLoud: () => void; onStuck: () => void; onOpen: (p: Piece) => void; onAdd: (p: Piece) => void }) => {
  const film = useRef<HTMLVideoElement>(null);
  const [runs, setRuns] = useState(false);
  const [src, setSrc] = useState(reel.bring ? "" : reel.film);
  useEffect(() => {
    if (!near || src || !reel.bring) return;
    let on = true;
    reel.bring().then((it) => on && setSrc(it), () => {}); // without it the still stays
    return () => void (on = false);
  }, [near, src, reel]);
  useEffect(() => {
    const el = film.current;
    if (!el || !near) return;
    el.muted = !loud;
    if (!play) return el.pause();
    void el.play().catch((e: Error) => e.name === "NotAllowedError" && onStuck());
  }, [play, loud, near, src]); // eslint-disable-line react-hooks/exhaustive-deps
  const cover = partOf(reel.cover);
  return (
    <>
      <div className="ca-reel__film">
        <img src={cover.file} alt="" loading="lazy" decoding="async" draggable={false} style={{ objectPosition: cover.style?.objectPosition }} />
        {near && src && <video ref={film} src={src} data-runs={runs || undefined} muted loop playsInline preload={play ? "auto" : "none"} disablePictureInPicture onPlaying={() => setRuns(true)} aria-label={`Film: ${reel.of.map((p) => p.name).join(", ")}`} />}
        <button type="button" onClick={onPlay} aria-label={play ? "Pause the film" : "Play the film"}>
          <Play on={play} />
        </button>
        <button type="button" onClick={onLoud} aria-label={loud ? "Sound off" : "Sound on"}>
          <Sound on={loud} />
        </button>
      </div>
      <ul>
        {[...reel.of.filter((p) => p.handle === own?.handle), ...reel.of.filter((p) => p.handle !== own?.handle)].slice(0, 2).map((p) => {
          const has = holds(held, p);
          const here = p.handle === own?.handle;
          return (
            <li key={p.handle}>
              <button type="button" disabled={here} onClick={() => onOpen(p)}>
                <Pic src={p.tile?.piece} loading="lazy" />
                <span>
                  <b>{p.name}</b>
                  <small>
                    <span className="ca-price">{rupees(p.price)}</span>
                    {!!p.was && p.was > p.price && <s>{rupees(p.was)}</s>}
                  </small>
                </span>
              </button>
              {here ? <small>This piece</small> : <button type="button" className="ca-next__put" onClick={() => (p.out ? onOpen(p) : onAdd(p))} aria-label={p.out ? `${p.name} is sold out. Look at it` : has ? `${p.name} is in your bag` : `Add the ${p.name} to your bag`}>
                {p.out ? "Look" : has ? "In bag" : "Add"}
              </button>}
            </li>
          );
        })}
      </ul>
    </>
  );
};

/*
  Shop the reel. The shop's own films side by side, a little of the next one in
  sight; the one in the middle runs, without a sound until she asks for it.
*/
const Reels = ({ own, reels, held, onOpen, onAdd }: { /** The piece of the page they are on. */ own?: Piece; reels: Reel[]; held: Set<string>; onOpen: (p: Piece) => void; onAdd: (p: Piece) => void }) => {
  const rail = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState(-1);
  const [near, setNear] = useState(false);
  const [loud, setLoud] = useState(false);
  const [still, setStill] = useState(() => calm() || saving());
  useEffect(() => {
    const el = rail.current!;
    const cards = [...el.children];
    const seen = new Map<Element, number>();
    const io = new IntersectionObserver(
      (list) => {
        list.forEach((e) => seen.set(e.target, e.intersectionRatio));
        const best = cards.reduce((a, b) => ((seen.get(b) ?? 0) > (seen.get(a) ?? 0) + 0.02 ? b : a));
        setAt((seen.get(best) ?? 0) > 0.55 ? cards.indexOf(best) : -1);
      },
      { threshold: [0, 0.3, 0.56, 0.7, 0.85, 1] },
    );
    cards.forEach((c) => io.observe(c.querySelector(".ca-reel__film") ? c : c));
    const soon = new IntersectionObserver(([e]) => e.isIntersecting && (setNear(true), soon.disconnect()), { rootMargin: "600px 0px" });
    soon.observe(el);
    return () => {
      io.disconnect();
      soon.disconnect();
    };
  }, [reels]);
  return (
    <section className="ca-reels" aria-label="Shop the reel">
      <h2 className="ca-h">Shop the reel</h2>
      <ul ref={rail}>
        {reels.map((reel, i) => (
          <li key={reel.film} className="ca-reel">
            <Film
              own={own}
              reel={reel}
              near={near && Math.abs(i - Math.max(0, at)) < 2}
              play={i === at && !still}
              loud={loud}
              held={held}
              onPlay={() => {
                if (i !== at) return rail.current!.children[i].scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
                setStill(!still);
              }}
              onLoud={() => {
                setLoud(!loud);
                if (!loud) setStill(false);
              }}
              onStuck={() => (loud ? setLoud(false) : setStill(true))}
              onOpen={onOpen}
              onAdd={onAdd}
            />
          </li>
        ))}
      </ul>
    </section>
  );
};

export default Reels;
