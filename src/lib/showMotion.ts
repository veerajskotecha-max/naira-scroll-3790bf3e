import { useState } from "react";
import { flushSync } from "react-dom";

/*
  The few pieces of motion that need a line of script: the photograph that
  travels to the bag, the photograph that grows from a card into its page, and
  the stillness of the page a shopper lands on. (An earned offer once threw
  sparks, and the bag once answered with a ring: both were drawn effects, and
  the look now keeps to photographs and plain movement.)

  Every one of them is skipped when the shopper asks for less motion, and
  when the browser cannot do it: the page then simply changes, as today.
  Only transform and opacity move, so a mid-range phone keeps its frame rate.
*/
export const EASE = "cubic-bezier(0.2, 0, 0, 1)";
export const SPRING = "cubic-bezier(0.34, 1.56, 0.64, 1)";

/** True when motion should be left out. */
export const calm = () => {
  try {
    return typeof window === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return true;
  }
};

/*
  The page a shopper lands on is there before this code is: every page is
  pre-built (scripts/prerender.ts), and the app draws the same page again in
  its place (main.tsx). Anything that makes an entrance would leave the screen
  at that moment and come back, a second or two into the visit. So until the
  shopper first presses something, whatever is drawn is simply there, and
  movement begins with what they do.

  The pre-built file is written with motion turned down, so it carries the
  same marks and stands still from its first paint.
*/
let landing = (() => {
  try {
    return calm() || Boolean(document.getElementById("root")?.hasChildNodes());
  } catch {
    return false;
  }
})();

/** True while what is drawn should simply be there, with no entrance. */
export const isLanding = () => landing;

/**
 * Whether this element was drawn on the page the shopper landed on. It is
 * settled as the element is first drawn and never changes after, so nothing
 * that stood still starts to move later. Set as `data-still` (show.css).
 */
export const useStill = () => useState<"" | undefined>(() => (landing ? "" : undefined))[0];

/** The first press ends the landing. Asked for once the app is on screen. */
export const endLandingAtFirstPress = () => {
  if (!landing) return () => {};
  const end = () => {
    landing = false;
  };
  window.addEventListener("click", end, { capture: true, once: true });
  return () => window.removeEventListener("click", end, { capture: true });
};

/** A short tap in the hand on phones that offer one (Android); nothing elsewhere. */
export const tick = (ms = 10) => {
  try {
    if (!calm()) navigator.vibrate?.(ms);
  } catch {
    /* not offered */
  }
};

/** The header's bag button, when it is on screen. */
const bagButton = (): HTMLElement | null => {
  const el = document.querySelector<HTMLElement>('button[aria-label="Open cart"]');
  if (!el) return null;
  const box = el.getBoundingClientRect();
  return box.width > 0 && box.bottom > 0 && box.top < window.innerHeight ? el : null;
};

/**
 * A copy of the photograph leaves its card and lands in the bag in the
 * header, which answers with a small bounce. It says "it went in there"
 * without opening the bag over the shop.
 */
export const flyToBag = (photo: HTMLImageElement | null, colour = "#C99A4C") => {
  const bag = bagButton();
  if (calm() || !photo || !bag || typeof photo.animate !== "function") return;
  const from = photo.getBoundingClientRect();
  const to = bag.getBoundingClientRect();
  if (from.width < 8 || from.bottom < 0 || from.top > window.innerHeight) return;

  const outer = document.createElement("div");
  outer.className = "sp-fly";
  outer.setAttribute("aria-hidden", "true");
  outer.style.cssText = `left:${from.left}px;top:${from.top}px;width:${from.width}px;height:${from.height}px;`;
  const inner = document.createElement("div");
  inner.style.cssText = `width:100%;height:100%;background:${colour} center / cover no-repeat url("${(photo.currentSrc || photo.src).replace(/"/g, "%22")}");will-change:transform,opacity;`;
  outer.appendChild(inner);
  document.body.appendChild(outer);

  const dx = to.left + to.width / 2 - (from.left + from.width / 2);
  const dy = to.top + to.height / 2 - (from.top + from.height / 2);
  const scale = Math.max(0.08, 26 / from.width);
  /* Under half a second on most cards, never over 0.6: long enough to follow,
     too short to be waited for. */
  const duration = Math.round(Math.min(600, Math.max(400, Math.hypot(dx, dy) * 0.8)));
  /* Across slowly at first, up quickly at first: the two together draw an arc. */
  outer.animate([{ transform: "translateX(0)" }, { transform: `translateX(${dx}px)` }], { duration, easing: "cubic-bezier(0.5, 0, 0.9, 0.6)", fill: "forwards" });
  const flight = inner.animate(
    [
      { transform: "translateY(0) scale(1)", opacity: 1 },
      { transform: `translateY(${dy * 0.86}px) scale(${Math.min(1, scale * 2.6)})`, opacity: 1, offset: 0.7 },
      { transform: `translateY(${dy}px) scale(${scale})`, opacity: 0.25 },
    ],
    { duration, easing: "cubic-bezier(0.1, 0.7, 0.3, 1)", fill: "forwards" },
  );
  const land = () => {
    outer.remove();
    bag.animate([{ transform: "scale(1)" }, { transform: "scale(1.24)" }, { transform: "scale(1)" }], { duration: 360, easing: SPRING });
    tick();
  };
  flight.onfinish = land;
  flight.oncancel = () => outer.remove();
};

type Transition = { finished: Promise<void> };
type StartTransition = (update: () => void | Promise<void>) => Transition;

/** The name the card's photograph and its page's first photograph share. */
export const PIECE_PHOTO = "sp-piece";

/**
 * Opens a piece's page with its photograph growing from the card into the
 * page's gallery (the browser's own view transition, where it has one:
 * Chrome and Android's in-app browsers since 2023, Safari since iOS 18).
 * `ready` is the page's code, already asked for at the touch. Anywhere else,
 * or with motion turned down, the page opens as it does today.
 */
export const openWithMorph = (photo: HTMLElement | null, go: () => void, ready?: Promise<unknown>) => {
  const start = (document as Document & { startViewTransition?: StartTransition }).startViewTransition;
  if (calm() || !photo || typeof start !== "function") {
    go();
    return;
  }
  const clear = () => {
    photo.style.removeProperty("view-transition-name");
  };
  const run = () => {
    photo.style.setProperty("view-transition-name", PIECE_PHOTO);
    try {
      const transition = start.call(document, async () => {
        flushSync(go);
        clear();
        await pagePhoto();
      });
      transition.finished.then(clear, clear);
    } catch {
      clear();
      go();
    }
  };
  /* The page's code is nearly always here already (asked for when the shop
     went quiet, and again at the touch). A connection too slow to have
     brought it is not made to wait for an effect: the page opens as today. */
  if (!ready) {
    run();
    return;
  }
  let here = false;
  ready.then(() => { here = true; }, () => undefined);
  Promise.race([ready.catch(() => undefined), new Promise((done) => window.setTimeout(done, 200))]).then(() => (here ? run() : go()));
};

/* The new page's first photograph, once it is in the page (or a beat later,
   and the page simply fades in). Timers, not frames: the browser holds its
   frames back while the page is being changed, so a frame callback would
   never come and the whole change would be given up on. */
const pagePhoto = () =>
  new Promise<void>((done) => {
    const until = performance.now() + 140;
    const look = () => {
      const img = document.querySelector<HTMLImageElement>("[data-sp-photo]");
      if (img || performance.now() > until) {
        /* The card's own photograph is already behind it (CARD_PHOTO below),
           so a sharper one still on its way is not waited on for long. */
        if (img && !img.complete && typeof img.decode === "function") {
          Promise.race([img.decode().catch(() => undefined), new Promise((wait) => window.setTimeout(wait, 80))]).then(() => done());
        } else done();
        return;
      }
      window.setTimeout(look, 16);
    };
    look();
  });

/** The key, in a page's history entry, of the photograph its card was showing. */
export const CARD_PHOTO = "spPhoto";

const cardPhotoOf = (state: unknown): URL | undefined => {
  const from = state && typeof state === "object" ? (state as Record<string, unknown>)[CARD_PHOTO] : undefined;
  if (typeof from !== "string") return undefined;
  try {
    const url = new URL(from);
    return url.protocol === "https:" && url.hostname === "cdn.shopify.com" ? url : undefined;
  } catch {
    return undefined;
  }
};
const pathOf = (url: string, base: URL) => {
  try {
    return new URL(url, base).pathname;
  } catch {
    return "";
  }
};

/**
 * The photograph a card was showing, to sit behind the page's first one
 * until the sharper copy arrives: the picture that grew out of the card is
 * then never an empty frame, however slow the connection. Only ever one of
 * the shop's own photographs, and only when it is the same picture.
 */
export const cardPhotoFor = (state: unknown, first: string | undefined): string | undefined => {
  const from = cardPhotoOf(state);
  return from && first && pathOf(first, from) === from.pathname ? from.href : undefined;
};

/**
 * Which of a piece's photographs the card was showing, so its page can open
 * on that one: the picture tapped is the picture that opens.
 */
export const cardPhotoIn = (state: unknown, gallery: readonly string[]): string | undefined => {
  const from = cardPhotoOf(state);
  return from ? gallery.find((url) => pathOf(url, from) === from.pathname) : undefined;
};
