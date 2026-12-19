import { useSyncExternalStore } from "react";

/*
  PREVIEW ONLY (branch shop-look). Three new looks are under the owner's
  review; nothing here is live. A link ending in ?look=a, ?look=b or ?look=c
  shows that look and keeps it for the visit; ?look=now goes back to the shop
  as it is today. Without the word the site is exactly today's, which is what
  every test sees.

    a, "Quiet":     one face, small type, photographs edge to edge.
    b, "Atelier":   the serif for names and the menu, a little more air.
    c, "Showpiece": Atelier's serif on Quiet's tight grid, with each piece's
                    own colour and motion through the page (phone first).

  When a look is chosen it becomes the page itself and this switch goes.
*/
export type Look = "now" | "a" | "b" | "c";

const KEY = "naira-look";
const isLook = (value: string | null): value is Look => value === "now" || value === "a" || value === "b" || value === "c";

let known: Look | null = null;

export const readLook = (): Look => {
  if (typeof window === "undefined") return "now";
  if (known) return known;
  let look: Look = "now";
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
    /* A private window without storage keeps today's look. */
  }
  known = look;
  /* The look's stylesheet reads this mark (look.css). */
  if (look !== "now") document.documentElement.dataset.look = look;
  return look;
};

const never = () => () => {};
const today = (): Look => "now";

/** The look this visit is previewing; "now" for every shopper today. */
export const useLook = (): Look => useSyncExternalStore(never, readLook, today);

/** "TRACK ORDER" → "Track Order". */
export const titleCase = (label: string) => label.toLowerCase().replace(/(^|\s)\S/g, (letter) => letter.toUpperCase());

/** The looks that set names and the menu in the serif. */
export const isSerif = (look: Look) => look === "b" || look === "c";

/** Menu words are kept in capitals; the serif looks set them in title case. */
export const menuLabel = (label: string, look: Look) => (isSerif(look) ? titleCase(label) : label);
