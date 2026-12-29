import type { ReactNode } from "react";
import { CHAIN_GIFT } from "@/lib/giftOffer";
import { clientsLabel, SHOP_RATING } from "@/lib/trust";
import { PREPAID_RATE } from "@/lib/prepaid";
import { deliveryRangeFromNow, formatDeliveryDate } from "@/lib/serviceability";
import Pin, { dayFor, usePin } from "./Pin";
import { unparted } from "./bits";
import { percent, rateAt, rupees } from "./sums";
import type { Asks, Piece } from "./types";
import { useWide } from "./useWide";

/** The shop's rating right by the name; a tap leads to what customers wrote. */
export const Rated = ({ onTap }: { onTap: () => void }) => (
  <button type="button" className="ca-rated" onClick={onTap} aria-label={`The shop is rated ${SHOP_RATING} out of 5, trusted by ${clientsLabel} clients. See the reviews`}>
    <svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true">
      <path d="M8 .9l2.1 4.9 5.3.5-4 3.5 1.2 5.2L8 12.2 3.4 15l1.2-5.2-4-3.5 5.3-.5z" />
    </svg>
    {SHOP_RATING}/5 shop rating <span>·</span> <u>{clientsLabel} clients</u>
  </button>
);

/* The apps' and the networks' own marks, in their own colours; the same drawings as in the shop's bag. */
const G = [
  ["#4285F4", "M452.93,372c0-6.26-0.56-12.25-1.6-18.01h-80.48v33L417.2,387 c-1.88,10.98-7.93,20.34-17.2,26.58v21.41h27.59C443.7,420.08,452.93,398.04,452.93,372z"],
  ["#34A853", "M400.01,413.58c-7.68,5.18-17.57,8.21-29.14,8.21c-22.35,0-41.31-15.06-48.1-35.36 h-28.46v22.08c14.1,27.98,43.08,47.18,76.56,47.18c23.14,0,42.58-7.61,56.73-20.71L400.01,413.58z"],
  ["#FABB05", "M320.09,370.05c0-5.7,0.95-11.21,2.68-16.39v-22.08h-28.46 c-5.83,11.57-9.11,24.63-9.11,38.47s3.29,26.9,9.11,38.47l28.46-22.08C321.04,381.26,320.09,375.75,320.09,370.05z"],
  ["#E94235", "M370.87,318.3c12.63,0,23.94,4.35,32.87,12.85l24.45-24.43 c-14.85-13.83-34.21-22.32-57.32-22.32c-33.47,0-62.46,19.2-76.56,47.18l28.46,22.08C329.56,333.36,348.52,318.3,370.87,318.3z"],
];
const PHONEPE = "M10.206 9.941h2.949v4.692c-.402.201-.938.268-1.34.268-1.072 0-1.609-.536-1.609-1.743V9.941zm13.47 4.816c-1.523 6.449-7.985 10.442-14.433 8.919C2.794 22.154-1.199 15.691.324 9.243 1.847 2.794 8.309-1.199 14.757.324c6.449 1.523 10.442 7.985 8.919 14.433zm-6.231-5.888a.887.887 0 0 0-.871-.871h-1.609l-3.686-4.222c-.335-.402-.871-.536-1.407-.402l-1.274.401c-.201.067-.268.335-.134.469l4.021 3.82H6.386c-.201 0-.335.134-.335.335v.67c0 .469.402.871.871.871h.938v3.217c0 2.413 1.273 3.82 3.418 3.82.67 0 1.206-.067 1.877-.335v2.145c0 .603.469 1.072 1.072 1.072h.938a.432.432 0 0 0 .402-.402V9.874h1.542c.201 0 .335-.134.335-.335v-.67z";
const PAY = "M0.232 9.4A.234.234 0 0 0 0 9.636v5.924c0 .132.096.238.216.241h1.09c.13 0 .237-.107.237-.24l.004-1.658H2.57c.857 0 1.453-.605 1.453-1.481v-1.538c0-.877-.596-1.484-1.453-1.484H.232zM9.264 9.4a.239.239 0 0 0-.237.241v2.47c0 .94.657 1.608 1.579 1.608h.675s.016 0 .037.004a.253.253 0 0 1 .222.253c0 .13-.096.235-.219.251l-.018.004-.303.006H9.739a.239.239 0 0 0-.236.24v1.09a.24.24 0 0 0 .236.242h1.75c.92 0 1.577-.669 1.577-1.608v-4.56a.239.239 0 0 0-.236-.24h-1.07a.239.239 0 0 0-.236.24c-.005.787 0 1.525 0 2.255a.253.253 0 0 1-.25.25h-.449a.253.253 0 0 1-.25-.255c.005-.754-.005-1.5-.005-2.25a.239.239 0 0 0-.236-.24zM5.26 9.406a.232.232 0 0 0-.238.226v1.023c0 .132.113.24.252.24h1.413c.112.017.2.1.213.23v.14c-.013.124-.1.214-.207.224h-.7c-.93 0-1.594.63-1.594 1.515v1.269c0 .88.57 1.506 1.495 1.506h1.94c.348 0 .63-.27.63-.6v-4.136c0-1.004-.508-1.637-1.72-1.637zM1.547 10.978h.678c.139 0 .25.115.25.256v.836a.253.253 0 0 1-.25.256h-.1c-.192.002-.386 0-.578 0zM6.217 12.955h.445c.139 0 .252.108.252.24v.932a.23.23 0 0 1-.014.076.25.25 0 0 1-.238.164h-.445a.247.247 0 0 1-.252-.24v-.933c0-.132.113-.239.252-.239Z";
const TM = "M15.85 8.167a.204.204 0 0 0-.04.004c-.68.19-.543 1.148-1.781 1.23h-.12a.23.23 0 0 0-.052.005h-.001a.24.24 0 0 0-.184.235v1.09c0 .134.106.241.237.241h.645v4.623c0 .132.104.238.233.238h1.058a.236.236 0 0 0 .233-.238v-4.623h.6c.13 0 .236-.107.236-.241v-1.09a.239.239 0 0 0-.236-.24h-.612V8.386a.218.218 0 0 0-.216-.22zM20.075 9.337c-.398 0-.762.15-1.042.395v-.124a.238.238 0 0 0-.234-.224h-1.07a.24.24 0 0 0-.236.242v5.92a.24.24 0 0 0 .236.242h1.07c.12 0 .217-.091.233-.209v-4.25a.393.393 0 0 1 .371-.408h.196a.41.41 0 0 1 .226.09.405.405 0 0 1 .145.319v4.074l.004.155a.24.24 0 0 0 .237.241h1.07a.239.239 0 0 0 .235-.23l-.001-4.246c0-.14.062-.266.174-.34a.419.419 0 0 1 .196-.068h.198c.23.02.37.2.37.408.005 1.396.004 2.8.004 4.224a.24.24 0 0 0 .237.241h1.07c.13 0 .236-.108.236-.241v-4.543c0-.31-.034-.442-.08-.577a1.601 1.601 0 0 0-1.51-1.09h-.015a1.58 1.58 0 0 0-1.152.5c-.291-.308-.7-.5-1.153-.5z";
const VISA = "M9.112 8.262L5.97 15.758H3.92L2.374 9.775c-.094-.368-.175-.503-.461-.658C1.447 8.864.677 8.627 0 8.479l.046-.217h3.3a.904.904 0 01.894.764l.817 4.338 2.018-5.102zm8.033 5.049c.008-1.979-2.736-2.088-2.717-2.972.006-.269.262-.555.822-.628a3.66 3.66 0 011.913.336l.34-1.59a5.207 5.207 0 00-1.814-.333c-1.917 0-3.266 1.02-3.278 2.479-.012 1.079.963 1.68 1.698 2.04.756.367 1.01.603 1.006.931-.005.504-.602.725-1.16.734-.975.015-1.54-.263-1.992-.473l-.351 1.642c.453.208 1.289.39 2.156.398 2.037 0 3.37-1.006 3.377-2.564m5.061 2.447H24l-1.565-7.496h-1.656a.883.883 0 00-.826.55l-2.909 6.946h2.036l.405-1.12h2.488zm-2.163-2.656l1.02-2.815.588 2.815zm-8.16-4.84l-1.603 7.496H8.34l1.605-7.496z";
/** How it can be paid for, by the marks she knows. */
export const Pays = ({ quiet, bare }: { /** In grey, so that the stones stay the only colour on the first screen. */ quiet?: boolean; /** Without a word: that she can pay in cash is said right by it. */ bare?: boolean }) => (
  <p className="ca-pays" data-quiet={quiet || undefined}>
    <svg viewBox="283.4 284.4 171.3 171.3" width="17" height="17" role="img" aria-label="Google Pay">
      {G.map(([fill, d]) => (
        <path key={fill} fill={fill} d={d} />
      ))}
    </svg>
    <svg viewBox="0 0 24 24" width="18" height="18" role="img" aria-label="PhonePe">
      <path fill="#5F259F" d={PHONEPE} />
    </svg>
    <svg viewBox="0 8.1 24 7.8" width="35" height="11.4" role="img" aria-label="Paytm">
      <path fill="#002970" d={PAY} />
      <path fill="#00BAF2" d={TM} />
    </svg>
    <svg viewBox="0 8.1 24 7.8" width="33" height="10.7" role="img" aria-label="Visa">
      <path fill="#1A1F71" d={VISA} />
    </svg>
    <svg viewBox="0 0 30 19" width="25" height="15.8" role="img" aria-label="Mastercard">
      <circle cx="9.5" cy="9.5" r="9.5" fill="#EB001B" />
      <circle cx="20.5" cy="9.5" r="9.5" fill="#F79E1B" />
      <path fill="#FF5F00" d="M15 1.754A9.5 9.5 0 0 1 15 17.246A9.5 9.5 0 0 1 15 1.754Z" />
    </svg>
    {!bare && <span>or cash on delivery</span>}
  </p>
);

/** When it would be with her, right under the buttons: the days of the whole country, or the one of her pincode once she has typed it. */
export const When = () => {
  const day = dayFor(usePin());
  return (
    <p className="ca-when">
      Free delivery, with you <b>{day ? `by ${formatDeliveryDate(day.by)}` : unparted(deliveryRangeFromNow())}</b>
    </p>
  );
};

/** What this piece costs alone, with one more and with two more, and when the chain comes free. Once she has one in her bag, the one she has reached stands under a line. */
const Steps = ({ price, pieces }: { price: number; /** With this one, and what is in her bag. */ pieces: number }) => {
  const wide = useWide();
  const each = (n: number) => ({ off: `each, ${percent(rateAt(n))} off`, of: rupees(price * (1 - rateAt(n))) });
  const steps: { say: string; of: string; off?: string }[] = [
    { say: "Buy 1", of: rupees(price) },
    { say: "Buy any 2", ...each(2) },
    { say: "Buy any 3", ...each(3) },
    { say: `From ${rupees(CHAIN_GIFT.minimum)}`, of: "Free chain", off: `worth ${rupees(CHAIN_GIFT.worth)}` },
  ];
  return (
    <section className="ca-steps" aria-label="More pieces, less for each">
      <ul>
        {steps.map(({ say, of, off }, i) => (
          <li key={say} data-now={(pieces > 1 && i === Math.min(3, pieces) - 1) || undefined}>
            <small>{say}</small>
            <b>{of}</b>
            <small>{off ?? "\u00a0"}</small>
          </li>
        ))}
      </ul>
      <p className="ca-small">
        For this piece, incl.{"\u00a0"}GST. Mix any, no code needed.{wide && ` The ${rupees(CHAIN_GIFT.minimum)} counts after the ${percent(rateAt(2)).replace("%", "")} or ${percent(rateAt(3))} off.`}
      </p>
    </section>
  );
};

/** Whether water does it harm is said here, and not first in a fold lower down. */
const everyday = ({ stays }: Piece) => {
  const care = stays?.more?.slice(-1)[0]?.[0] ?? "";
  return /^Keep (it|them) dry/.test(care) ? "Keep it dry" : /water are fine/.test(care) ? "Daily wear, also in water" : "For everyday wear";
};

const ICONS = {
  box: "M3 7.5l9-4 9 4v9l-9 4-9-4zM3 7.5l9 4 9-4M12 11.5v9M7.5 5.5l9 4v3.5",
  cash: "M2.5 6.5h19v11h-19zM12 9.4a2.6 2.6 0 100 5.2 2.6 2.6 0 000-5.2zM5.5 9.5v5M18.5 9.5v5",
  gem: "M7 4.5h10l4 5.2L12 20 3 9.7zM3 9.7h18M9 9.7L12 20l3-10.3-3-5.2z",
  skin: "M12 3.2c3.4 3.9 5.6 6.8 5.6 10a5.6 5.6 0 01-11.2 0c0-3.2 2.2-6.1 5.6-10zM9.3 13.4a2.8 2.8 0 002.4 2.7",
  back: "M4.5 12a7.5 7.5 0 107.5-7.5H6M9 1.5l-3 3 3 3",
};
const Sure = ({ icon, title, say }: { icon: keyof typeof ICONS; title: string; say: string }) => (
  <li>
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
      <path d={ICONS[icon]} strokeLinejoin="round" />
    </svg>
    <span>
      <b>{title}</b>
      <small>{say}</small>
    </span>
  </li>
);

/*
  What she wants to be sure of before she buys, right under the buttons: what
  two and three cost, the four promises, when it would be with her, and whom
  she can ask.
*/
const Trust = ({ piece, assured, pieces, asks, onFit, children }: { piece: Piece; /** Its three years are named by the buttons already. */ assured?: boolean; pieces: number; asks: Asks; /** To the check of her wrist. */ onFit?: () => void; children?: ReactNode }) => {
  const wide = useWide();
  const sized = (piece.place === "hand" || piece.place === "ring") && !!(piece.sized || piece.check || piece.fits || piece.choice?.some((c) => c.name === "Size"));
  return (
  <div className="ca-sure">
    {!piece.out && <Steps price={piece.price} pieces={pieces} />}
    <ul className="ca-sure__four">
      {/* On a computer the free delivery stands in the same column already, by the buttons. */}
      {wide ? <Sure icon="box" title="Gift-boxed" say="Insured on its way to you" /> : <Sure icon="box" title="Free delivery" say="Insured and gift-boxed" />}
      <Sure icon="cash" title="Cash on delivery" say={`${percent(PREPAID_RATE)} less if you pay online`} />
      {assured ? <Sure icon="skin" title="Skin-safe" say={everyday(piece)} /> : <Sure icon="gem" title="3-year assurance" say="On the plating" />}
      {/* What comes in sizes: that a wrong one stays with her is said before she buys. */}
      <Sure icon="back" title="7 days if faulty" say={sized ? "Not for a wrong size" : "Repair, swap or store credit"} />
    </ul>
    {!piece.out && !piece.pre && <Pin />}
    {children}
    {onFit && !piece.out && (
      <p className="ca-small ca-sure__who">
        Wrist over {/([\d.]+)\D*$/.exec(piece.check!.size)![1]} cm?{" "}
        <button type="button" className="ca-link" onClick={onFit}>
          See which one fits
        </button>
      </p>
    )}
    <p className="ca-small ca-sure__who">
      Questions?{" "}
      <a className="ca-link" href={asks.href} target="_blank" rel="noopener noreferrer">
        Ask us on WhatsApp
      </a>
    </p>
  </div>
  );
};

export default Trust;
