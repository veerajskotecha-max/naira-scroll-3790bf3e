import { useSyncExternalStore } from "react";

/*
  The look of the shop. "Showpiece" (c) has been the shop for every shopper
  since 23 Dec 2026 (the owner, that day: "Ship this live").

  The shop as it was before is kept for now behind ?look=now, for that visit
  only: to set the two side by side, and so that going back for everyone is
  one word (LIVE, below). ?look=a and ?look=b are the two looks shown before
  this one and not chosen:

    now:            the shop as it was until 23 Dec 2026.
    a, "Quiet":     one face, small type, photographs edge to edge.
    b, "Atelier":   the serif for names and the menu, a little more air.
    c, "Showpiece": Atelier's serif on Quiet's tight grid, with each piece's
                    own colour and motion through the page (phone first).

  Once the owner has settled on it, c becomes the page itself, and now, a, b
  and this switch go.
*/
export type Look = "now" | "a" | "b" | "c";

/** The look every shopper sees. */
export const LIVE: Look = "c";

const KEY = "naira-look";
const isLook = (value: string | null): value is Look => value === "now" || value === "a" || value === "b" || value === "c";

let known: Look | null = null;

export const readLook = (): Look => {
  if (typeof window === "undefined") return LIVE;
  if (known) return known;
  let look: Look = LIVE;
  try {
    const asked = new URLSearchParams(window.location.search).get("look");
    if (isLook(asked)) {
      look = asked;
      window.sessionStorage.setItem(KEY, look);
    } else {
      const kept = window.sessionStorage.getItem(KEY);
      if (isLook(kept)) look = kept;
    }
  } catch {
    /* A private window without storage keeps the shop's own look. */
  }
  known = look;
  /* The look's stylesheet reads this mark (look.css). A pre-built page comes
     with the live look's mark already on it, so "now" takes it off. */
  if (look === "now") delete document.documentElement.dataset.look;
  else document.documentElement.dataset.look = look;
  return look;
};

const never = () => () => {};
const live = (): Look => LIVE;

/** The look this visit is in: the live one, unless its link asked for another. */
export const useLook = (): Look => useSyncExternalStore(never, readLook, live);

/** "TRACK ORDER" → "Track Order". */
export const titleCase = (label: string) => label.toLowerCase().replace(/(^|\s)\S/g, (letter) => letter.toUpperCase());

/** The looks that set names and the menu in the serif. */
export const isSerif = (look: Look) => look === "b" || look === "c";

/** Menu words are kept in capitals; the serif looks set them in title case. */
export const menuLabel = (label: string, look: Look) => (isSerif(look) ? titleCase(label) : label);
