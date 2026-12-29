import { useEffect, type RefObject } from "react";

/** Whether something between an element and the box over the page can still be moved by the thumb. */
const moves = (from: Element | null, box: Element) => {
  for (let el = from; el && box.contains(el); el = el.parentElement) {
    const s = getComputedStyle(el);
    if (/auto|scroll/.test(s.overflowY) && el.scrollHeight > el.clientHeight + 1) return true;
    if (/auto|scroll/.test(s.overflowX) && el.scrollWidth > el.clientWidth + 1) return true;
  }
  return false;
};

/*
  What everything that opens over the page needs: the rest of the page is out
  of reach and stands still, Escape closes it, the focus goes into it (it needs
  a tabIndex of -1) and, when it is gone, back to where it was.
*/
export const useOver = (here: boolean, box: RefObject<HTMLElement>, onClose: () => void) => {
  useEffect(() => {
    const el = box.current;
    if (!here || !el) return;
    const back = document.activeElement as HTMLElement | null;
    const others: Element[] = [];
    for (let at: Element = el; at.parentElement && at !== document.body; at = at.parentElement)
      others.push(...[...at.parentElement.children].filter((c) => c !== at && !c.hasAttribute("inert") && !/^(SCRIPT|STYLE)$/.test(c.tagName)));
    others.forEach((c) => c.setAttribute("inert", ""));
    const root = document.documentElement;
    const was = root.style.overflow;
    root.style.overflow = "hidden";
    /* An older iPhone moves the page behind all the same. */
    const still = (e: TouchEvent) => e.touches.length === 1 && e.cancelable && !moves(e.target as Element, el) && e.preventDefault();
    el.addEventListener("touchmove", still, { passive: false });
    el.focus({ preventScroll: true });
    /* With another one open over it, it is that one's to close. */
    const key = (e: KeyboardEvent) => e.key === "Escape" && !el.hasAttribute("inert") && onClose();
    addEventListener("keydown", key);
    return () => {
      others.forEach((c) => c.removeAttribute("inert"));
      root.style.overflow = was;
      el.removeEventListener("touchmove", still);
      removeEventListener("keydown", key);
      back?.focus?.({ preventScroll: true });
    };
  }, [here, onClose]); // eslint-disable-line react-hooks/exhaustive-deps
};
