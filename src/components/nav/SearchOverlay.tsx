import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type MouseEvent } from "react";
import { trackPixel } from "@/lib/pixel";
import { Link } from "react-router-dom";
import { Search, X } from "lucide-react";
import { useLiveJewellery } from "@/hooks/useLiveJewellery";
import { parseQuery, searchPieces, shopPageFor } from "@/lib/search";
import { cardCover } from "@/lib/cardCover";
import { coatingOf } from "@/lib/jewelleryPresentation";
import { useModalFocus } from "@/hooks/useModalFocus";

const jost = { fontFamily: "var(--nf-font-label)" } as const;

const RECENT_KEY = "naira-recent-searches";

const cdn = (url: string, w: number) => {
  if (!url?.includes("cdn.shopify.com")) return url;
  const [base, q] = url.split("?");
  const params = new URLSearchParams(q);
  params.set("width", String(w));
  return `${base}?${params.toString()}`;
};

interface Hit {
  key: string;
  title: string;
  caption: string;
  price: string;
  image: string;
  to: string;
}

/* Each of these returns pieces; "Gifting" never matched anything. */
const POPULAR = ["Rings", "Zircone", "Necklace", "Pearl", "Under 1500"];
const MAX_RESULTS = 10;
/* How long a query has to stand still to count as a search. */
export const SEARCH_SETTLE_MS = 1000;

/**
 * Instant search over the live catalogue — jewellery pieces and apparel
 * products are indexed client-side by title, category and Shopify tags, so a
 * query resolves without a round trip.
 */
/* onFollow, when given, takes over a result tap (closing first, then going) —
   for a search that holds a history entry while open; see useBackToClose. */
const SearchOverlay = ({
  open,
  onClose,
  onFollow,
}: {
  open: boolean;
  onClose: () => void;
  onFollow?: (e: MouseEvent<HTMLAnchorElement>) => void;
}) => {
  const [q, setQ] = useState("");
  const [recent, setRecent] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const { jewellery } = useLiveJewellery();

  /* Meta's Search event, once per query a shopper settles on. It used to fire
     only when a result or "See all" was tapped, so a search that found nothing
     (the clearest sign of demand we do not meet) or was typed and left never
     reached Meta. Now a query counts once it stands still for a second, when
     Enter is pressed, when a result is followed, or when the search is closed
     with it typed; whichever comes first sends it, the rest do not repeat it. */
  const reported = useRef(new Set<string>());
  const latest = useRef("");
  latest.current = q;
  const report = useCallback((term: string) => {
    const clean = term.trim();
    const key = clean.toLowerCase();
    if (clean.length < 2 || reported.current.has(key)) return;
    reported.current.add(key);
    trackPixel("Search", { search_string: clean, content_type: "product" });
  }, []);
  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => report(q), SEARCH_SETTLE_MS);
    return () => window.clearTimeout(timer);
  }, [open, q, report]);

  useEffect(() => {
    if (!open) return;
    reported.current = new Set();
    setQ("");
    try {
      setRecent(JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]"));
    } catch {
      setRecent([]);
    }
    const t = window.setTimeout(() => inputRef.current?.focus(), 60);
    document.body.style.overflow = "hidden";
    return () => {
      window.clearTimeout(t);
      document.body.style.overflow = "";
      // Closed with a query typed and not yet counted: it still counts.
      report(latest.current);
    };
  }, [open, report]);

  // Escape closes, Tab stays inside, and focus goes back to the Search button
  // on close. The field takes focus itself, above, once the overlay is up.
  useModalFocus(dialogRef, open, onClose, { moveFocus: false });

  /* Jewellery is ranked by lib/search; apparel keeps its plain text match and
     only fills the list after the pieces. */
  const { results, total, seeAll } = useMemo(() => {
    const term = q.trim();
    if (term.length < 2) return { results: [] as Hit[], total: 0, seeAll: null as null | { to: string; label: string } };
    const pieces = searchPieces(jewellery, term);
    const jewels: Hit[] = pieces.map((p) => ({
      key: `j-${p.handle}`,
      title: p.name,
      caption: `${p.category} · ${coatingOf(p)}`,
      price: p.priceLabel,
      image: cardCover(p),
      to: `/jewellery/${p.handle}`,
    }));
    // Search is jewellery only: ready-wear apparel is no longer sold on the site.
    const matches = jewels;
    const to = shopPageFor(term);
    const { category } = parseQuery(term);
    return {
      results: matches.slice(0, MAX_RESULTS),
      total: matches.length,
      seeAll: to ? { to, label: `See all ${category ? category.toLowerCase() : "pieces"}${pieces.length ? ` (${pieces.length})` : ""}` } : null,
    };
  }, [q, jewellery]);

  /* The keyboard's Go / Enter: the filtered shop page when the search is a
     category or a price, otherwise the best match. It clicks the same link a
     tap would, so closing and history work the same way. */
  const go = (e: FormEvent) => {
    e.preventDefault();
    const best = listRef.current?.querySelector<HTMLAnchorElement>("a[data-search-go]");
    // Nothing to follow (no match): the search itself still counts.
    if (best) best.click();
    else report(q);
  };

  const remember = (term: string) => {
    const clean = term.trim();
    if (clean.length < 2) return;
    report(clean);
    const next = [clean, ...recent.filter((r) => r.toLowerCase() !== clean.toLowerCase())].slice(0, 5);
    setRecent(next);
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    } catch {
      /* storage blocked: the search itself must still go ahead */
    }
  };

  if (!open) return null;

  return (
    <div ref={dialogRef} className="fixed inset-0 z-[90]" role="dialog" aria-modal="true" aria-label="Search">
      <button className="absolute inset-0 bg-black/40" onClick={onClose} aria-label="Close search" tabIndex={-1} />
      <div className="relative mx-auto w-full max-w-3xl animate-fade-in bg-[#F4F1ED] p-5 shadow-xl sm:p-7">
        <form role="search" onSubmit={go} className="flex items-center gap-3 border-b border-nf-ink/15 pb-3">
          <Search size={18} strokeWidth={1.5} className="opacity-50" />
          <input
            ref={inputRef}
            type="search"
            enterKeyHint="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
    placeholder="Search rings, necklaces, earrings…"
            className="w-full bg-transparent text-base text-nf-ink placeholder:text-nf-ink/35 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
            aria-label="Search products"
          />
          <button type="button" onClick={onClose} aria-label="Close search" className="-my-2 -mr-3 flex h-11 w-11 shrink-0 items-center justify-center opacity-60 hover:opacity-100">
            <X size={18} strokeWidth={1.5} />
          </button>
        </form>

        <div ref={listRef} className="max-h-[60vh] overflow-y-auto">
          {results.length > 0 ? (
            <ul className="mt-4 space-y-1">
              {results.map((h, i) => (
                <li key={h.key}>
                  <Link
                    to={h.to}
                    data-search-go={!seeAll && i === 0 ? "" : undefined}
                    onClick={(e) => {
                      remember(q);
                      if (onFollow) onFollow(e);
                      else onClose();
                    }}
                    className="flex items-center gap-3 p-2 transition-colors hover:bg-black/5"
                  >
                    <span className="h-14 w-14 shrink-0 overflow-hidden bg-nf-ivory-deep">
                      {h.image && <img src={cdn(h.image, 120)} alt="" loading="lazy" className="h-full w-full object-cover" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[14px] text-nf-ink">{h.title}</span>
                      <span className="block truncate text-[10px] tracking-nf-14 text-nf-ink/45" style={jost}>
                        {h.caption}
                      </span>
                    </span>
                    <span className="text-[13px] text-nf-ink/80" style={{ ...jost, fontVariantNumeric: "tabular-nums" }}>
                      {h.price}
                    </span>
                  </Link>
                </li>
              ))}
              {seeAll && (
                <li>
                  <Link
                    to={seeAll.to}
                    data-search-go=""
                    onClick={(e) => {
                      remember(q);
                      if (onFollow) onFollow(e);
                      else onClose();
                    }}
                    className="flex min-h-[44px] items-center justify-between p-2 text-[12px] tracking-nf-14 text-nf-ink underline decoration-nf-gold underline-offset-4"
                    style={jost}
                  >
                    {seeAll.label.toUpperCase()} <span aria-hidden="true">→</span>
                  </Link>
                </li>
              )}
              {!seeAll && total > results.length && (
                <li className="p-2 text-[12px] text-nf-ink/55">
                  Showing {results.length} of {total}. Add a word to narrow it down.
                </li>
              )}
            </ul>
          ) : q.trim().length >= 2 ? (
            <p className="mt-6 text-[13px] text-nf-ink/55">
              Nothing matches “{q.trim()}”. Try a category such as rings or necklaces.
            </p>
          ) : (
            <div className="mt-6 space-y-6">
              {recent.length > 0 && (
                <div>
                  <p className="text-[9px] tracking-[0.28em] text-nf-ink/40" style={jost}>
                    RECENT
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {recent.map((r) => (
                      <button
                        key={r}
                        onClick={() => setQ(r)}
                        className="min-h-[44px] border border-nf-ink/20 px-3 text-[10px] tracking-nf-14 text-nf-ink/65 hover:border-nf-ink"
                        style={jost}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <div>
                <p className="text-[9px] tracking-[0.28em] text-nf-ink/40" style={jost}>
                  POPULAR
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {POPULAR.map((p) => (
                    <button
                      key={p}
                      onClick={() => setQ(p)}
                      className="min-h-[44px] border border-nf-ink/20 px-3 text-[10px] tracking-nf-14 text-nf-ink/65 hover:border-nf-ink"
                      style={jost}
                    >
                      {p.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SearchOverlay;
