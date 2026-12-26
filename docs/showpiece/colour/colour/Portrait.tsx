import { memo, useLayoutEffect, useRef, useState } from "react";
import { dress, seated, type Seat, type Sitting } from "./dress";
import { calm } from "./film";
import { flood } from "./flood";
import type { Place } from "./types";
import type { OnHer, Trio } from "./Worn";

/*
  She comes along into the bag. Once there is a piece for each of the three
  places in it, the photo of her in all of them stands beside the stack, every
  piece about level with its own colour. From the page she comes over as she is;
  if the last of them was put on in here, she opens out of that piece.
*/
const EASE = "cubic-bezier(.3,.7,.1,1)";
const photosOf = ({ her, ear, hand }: Sitting) => [her, ear, hand];
/** The transform that draws a cut-out laid out for one place as it was in another, `x` and `y` from here. */
const asIn = (was: Seat, now: Seat, x = 0, y = 0) => {
  const k = was.w / now.w;
  const [ox, oy] = now.about ?? [0, 0];
  return `translate3d(${was.x + x + (k - 1) * ox}px,${was.y + y + (k - 1) * oy}px,0) scale(${k}) rotate(${was.turn ?? 0}deg) translateX(${now.flip ? now.w - 2 * ox : 0}px) scaleX(${now.flip ? -1 : 1})`;
};

const Portrait = ({ trio, from, by, late, onNone }: {
  trio: Trio;
  /** How she stood on the page, if she comes from there. */
  from: OnHer | null;
  /** Where the last piece was put on, if it was in here. */
  by: Place | null;
  /** Her photos were not there yet when the bag came up. */
  late: boolean;
  /** These three do not go together in this box. */
  onNone: () => void;
}) => {
  const box = useRef<HTMLDivElement>(null);
  const her = useRef<HTMLDivElement>(null);
  const [seat, setSeat] = useState<Sitting | null>(null);
  const { ear, neck, hand } = trio;
  useLayoutEffect(() => {
    const el = box.current!;
    let was = "";
    const lay = () => {
      const [w, h] = [el.clientWidth, el.clientHeight];
      if (!w || was === `${w} ${h}`) return;
      was = `${w} ${h}`;
      const sits = dress(neck.her.bust!, neck.her.ar, ear.her.lobe!, hand.her.arm!, w, h, 0);
      if (sits) setSeat(sits);
      else onNone();
    };
    lay();
    const ro = new ResizeObserver(lay);
    ro.observe(el);
    return () => ro.disconnect();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const there = !!seat;
  useLayoutEffect(() => {
    const el = box.current!;
    if (!seat || calm()) return;
    if (from) {
      const q = el.getBoundingClientRect();
      const p = from.box;
      const time = { duration: 700, easing: EASE };
      const [x, y] = [p.x - q.x, p.y - q.y];
      el.animate([{ clipPath: `inset(${y}px ${q.right - p.right}px ${q.bottom - p.bottom}px ${x}px)` }, { clipPath: "inset(0px 0px 0px 0px)" }], time);
      const [then, now] = [photosOf(from.seat), photosOf(seat)];
      [...her.current!.children].forEach((part, i) => part.animate([{ transform: asIn(then[i], now[i], x, y) }, { transform: asIn(now[i], now[i]) }], time));
    } else if (by) {
      const [x, y] = seat.at[by];
      const run = flood(her.current!, { x, y, w: el.clientWidth, h: el.clientHeight }, 640, 22);
      return () => run.cancel();
    } else if (late) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: "ease" });
  }, [there]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div ref={box} className="cl-portrait" role="img" aria-label={`She wears the ${ear.name}, the ${neck.name} and the ${hand.name}`}>
      <div ref={her}>{seat && [neck.her.on, ear.her.lobe!.src, hand.her.arm!.src].map((src, i) => <img key={src} src={src} alt="" draggable={false} style={seated(photosOf(seat)[i])} />)}</div>
    </div>
  );
};

export default memo(Portrait);
