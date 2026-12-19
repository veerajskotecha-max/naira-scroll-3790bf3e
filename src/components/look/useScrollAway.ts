import { useEffect, useState } from "react";

/*
  PREVIEW ONLY (look "c", lib/look.ts). True while the shopper is travelling
  down the page, false as soon as they turn back up or are near its top. The
  category row uses it to slip under the header and leave the screen to the
  photographs. One passive listener, read once a frame.
*/
export const useScrollAway = (enabled: boolean, from = 420) => {
  const [away, setAway] = useState(false);
  useEffect(() => {
    if (!enabled) {
      setAway(false);
      return;
    }
    let last = window.scrollY;
    let frame = 0;
    const read = () => {
      frame = 0;
      const y = window.scrollY;
      const moved = y - last;
      /* A few pixels of drift under a resting thumb change nothing. */
      if (Math.abs(moved) < 6) return;
      setAway(moved > 0 && y > from);
      last = y;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [enabled, from]);
  return away;
};
