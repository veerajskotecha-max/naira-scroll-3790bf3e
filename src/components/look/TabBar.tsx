import { useLayoutEffect, useRef } from "react";

/*
  PREVIEW ONLY (look "c", lib/look.ts). The one line under the category words:
  it slides to the word in use (the element marked data-tab-on in its row) and
  stretches to that word's width. Placed by transform alone (show.css
  `.sp-tabbar`), so the slide costs no layout.
*/
const TabBar = ({ watch }: { watch: string }) => {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const bar = ref.current;
    const row = bar?.parentElement;
    if (!bar || !row) return;
    const place = () => {
      const on = row.querySelector<HTMLElement>("[data-tab-on]");
      bar.style.setProperty("--x", `${on?.offsetLeft ?? 0}px`);
      bar.style.setProperty("--w", String(on?.offsetWidth ?? 0));
    };
    place();
    const sizes = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(place);
    sizes?.observe(row);
    /* The words' widths change once their face has arrived. */
    document.fonts?.ready.then(place).catch(() => undefined);
    return () => sizes?.disconnect();
  }, [watch]);
  return <span ref={ref} aria-hidden="true" className="sp-tabbar" />;
};

export default TabBar;
