import { useEffect, useState } from "react";
import { captured } from "@/lib/newLook";

/*
  What only the saved page needs (scripts/prerender.ts): a computer does not
  show it. It is saved as a phone draws it; the app, there within the second,
  draws it for a computer's own width.
*/
const HIDDEN = "@media (min-width: 900px) { #root > * { visibility: hidden; } }";

/**
 * It is saved with today's prices, so it waits for Shopify's answer; if none
 * comes it is saved with those it was prepared with. While it waits, the page
 * asks not to be indexed, and that is what the script goes by.
 */
export const useUnready = (isLive: boolean) => {
  const [late, setLate] = useState(false);
  useEffect(() => {
    if (!captured()) return;
    const t = window.setTimeout(() => setLate(true), 8000);
    return () => clearTimeout(t);
  }, []);
  return captured() && !isLive && !late;
};

/*
  The app draws the page once more over the one that was saved. She has been
  looking at it for a while by then, so nothing on it may come in a second
  time: for a moment everything simply stands there.
*/
const page = typeof document === "undefined" ? undefined : document.documentElement;
if (page?.classList.contains("nf-calm") && !captured()) page.dataset.still = "";
export const useStill = () =>
  useEffect(() => {
    if (page?.dataset.still === undefined) return;
    const t = window.setTimeout(() => delete page.dataset.still, 1600);
    return () => clearTimeout(t);
  }, []);

const Saved = () => (captured() ? <style dangerouslySetInnerHTML={{ __html: HIDDEN }} /> : null);

export default Saved;
