import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";

export type Part = { say: string; at: RefObject<HTMLElement> };

/** The parts of a page, each a tap away: at the foot of the first screen, and from there on at its top; on a computer the way back, `back`, stays beside them. The one that is being read is underlined; past the last one, `end`, none is. */
const Parts = ({ of, end, back, onGo }: { of: Part[]; end: RefObject<HTMLElement>; back?: ReactNode; onGo: (at: RefObject<HTMLElement>) => void }) => {
  const [now, setNow] = useState(-1);
  const bar = useRef<HTMLElement>(null);
  const parts = useRef(of);
  parts.current = of;
  const going = useRef(0); // until then the page is on its way to the one that was tapped
  useEffect(() => {
    let turn = 0;
    const read = () => {
      turn = 0;
      if (performance.now() < going.current) return;
      const line = window.innerHeight * 0.42;
      const there = (at: RefObject<HTMLElement>) => !!at.current && at.current.getBoundingClientRect().top <= line;
      setNow(there(end) ? -1 : parts.current.reduce((n, p, i) => (there(p.at) ? i : n), -1));
    };
    const on = () => (turn ||= requestAnimationFrame(read));
    addEventListener("scroll", on, { passive: true });
    read();
    return () => {
      removeEventListener("scroll", on);
      cancelAnimationFrame(turn);
    };
  }, [end]);
  /* On the narrowest phones the bar goes on past the edge: the one that is read stays in sight. */
  useEffect(() => {
    const el = bar.current;
    const it = el?.children[now] as HTMLElement | undefined;
    if (el && el.scrollWidth > el.clientWidth) el.scrollTo({ left: it ? it.offsetLeft - (el.clientWidth - it.offsetWidth) / 2 : 0, behavior: "smooth" });
  }, [now]);
  return (
    <nav ref={bar} className="ca-parts" aria-label="On this page">
      {back}
      {of.map((p, i) => (
        <button
          key={p.say}
          type="button"
          aria-current={i === now ? "true" : undefined}
          onClick={() => {
            going.current = performance.now() + 900;
            setNow(i);
            onGo(p.at);
          }}
        >
          {p.say}
        </button>
      ))}
    </nav>
  );
};

export default Parts;
