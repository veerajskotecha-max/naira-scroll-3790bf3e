import { Link } from "react-router-dom";
import { OFFER_WORDS } from "@/lib/theOffer";

/**
 * Clickable strip — the marquee doubles as the entry point to the jewellery,
 * so the line in the copy has somewhere to land.
 *
 * It leads with the shop's one offer, in the offer's own words
 * (lib/theOffer.ts; the owner, 2 Nov 2026: "add the offer smartly to ...
 * website headline"). Then the shipping promise and the small-run scarcity
 * line. No code is named here: the bag applies the offer's own by itself.
 *
 * The marquee animates to translateX(-50%), so the run must be exactly two
 * identical halves or it visibly jumps on loop.
 */
const OFFER_LINE = OFFER_WORDS.line.toUpperCase();
const MESSAGES = [OFFER_LINE, "FREE INSURED SHIPPING", "MADE IN LIMITED BATCHES"];

/* One half of the run, the lines twice over: one round of them is about
   1,060px at desktop size, and a screen wider than one half would show the
   bare strip at its right edge before each loop. */
const HALF = [...MESSAGES, ...MESSAGES];

/* The pace the strip has always had: 22 s for about 108 characters' worth of
   lines, each line's padding and star counted as 13. The duration grows with
   the run, so a longer one is not a faster one (about 48 s now). */
const SECONDS_PER_CHARACTER = 22 / 108;
const SEPARATOR_CHARACTERS = 13;
const RUN_SECONDS =
  Math.round(SECONDS_PER_CHARACTER * HALF.reduce((sum, text) => sum + text.length + SEPARATOR_CHARACTERS, 0) * 10) / 10;

const AnnouncementBar = () => (
  <div
    data-announcement
    className="pause-animation w-full overflow-hidden"
    style={{ backgroundColor: "#AEBDB6", height: "var(--announcement-h)" }}
  >
    <Link
      to="/jewellery"
      aria-label={`Shop the jewellery — ${OFFER_LINE.toLowerCase()}, free insured shipping, made in limited batches`}
      className="flex items-center h-full"
    >
      <div className="animate-marquee flex shrink-0 items-center whitespace-nowrap" style={{ animationDuration: `${RUN_SECONDS}s` }}>
        {[...HALF, ...HALF].map((text, i) => (
          <span
            key={i}
            className="font-sans text-[11px] md:text-[12px] lg:text-[13px] font-medium uppercase tracking-[0.18em] px-8"
            style={{ color: "#FFFFFF" }}
          >
            {text}
            <span className="ml-8" aria-hidden="true">
              ✦
            </span>
          </span>
        ))}
      </div>
    </Link>
  </div>
);

export default AnnouncementBar;
