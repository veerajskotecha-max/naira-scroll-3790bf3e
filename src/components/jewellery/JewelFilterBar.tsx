import { useId, useMemo, useRef, useState, type CSSProperties } from "react";
import { Check, ChevronDown, SlidersHorizontal, X } from "lucide-react";
import type { JewelPiece } from "@/data/jewellery";
import { SHOP_WORDS, fitsWords, tagOf, wordsIn, type ShopWord, type WordGroup } from "@/lib/shopFilters";
import "./filter.css";

const jost = { fontFamily: "var(--nf-font-label)" } as const;

export type SortKey = "featured" | "best" | "price-asc" | "price-desc" | "newest";

// eslint-disable-next-line react-refresh/only-export-components -- the filter model lives with the bar that edits it
export const SORT_OPTIONS: Array<{ key: SortKey; label: string }> = [
  { key: "featured", label: "Featured" },
  { key: "best", label: "Best selling" },
  { key: "price-asc", label: "Price: low to high" },
  { key: "price-desc", label: "Price: high to low" },
  { key: "newest", label: "Newest first" },
];

export interface JewelFilters {
  sort: SortKey;
  maxPrice: number | null;
  /** Lower bound, set by the one-tap price bands on the shop page. */
  minPrice?: number | null;
  inStockOnly: boolean;
  /** The words chosen, as the link carries them: "Studs,Hearts" (lib/shopFilters). */
  tag: string | null;
}

// eslint-disable-next-line react-refresh/only-export-components -- the filter model lives with the bar that edits it
export const emptyFilters: JewelFilters = { sort: "featured", maxPrice: null, minPrice: null, inStockOnly: false, tag: null };

export const PRICE_BANDS = [
  { key: "under-999", label: "UNDER ₹999", min: null, max: 998.99 },
  { key: "999-1499", label: "₹999–1,499", min: 999, max: 1499.99 },
  { key: "1500-plus", label: "₹1,500+", min: 1500, max: null },
] as const;
export type PriceBand = (typeof PRICE_BANDS)[number];

// eslint-disable-next-line react-refresh/only-export-components -- the filter model lives with the bar that edits it
export const parsePriceBound = (value: string | null): number | null => {
  if (!value?.trim()) return null;
  const amount = Number(value);
  return Number.isFinite(amount) && amount >= 0 ? amount : null;
};

/** Applies the sort + filter set to a list of pieces. Pure, so it is safe to memoise. */
// eslint-disable-next-line react-refresh/only-export-components -- the filter model lives with the bar that edits it
export const applyJewelFilters = (
  pieces: JewelPiece[],
  f: JewelFilters,
  opts?: { keepSoldOutInPlace?: boolean },
) => {
  let out = pieces.slice();
  if (f.inStockOnly) out = out.filter((p) => p.availableForSale);
  const { maxPrice, minPrice, tag } = f;
  if (maxPrice != null) out = out.filter((p) => p.price <= maxPrice);
  if (minPrice != null) out = out.filter((p) => p.price >= minPrice);
  const words = wordsIn(tag);
  if (words.length) out = out.filter((p) => fitsWords(p, words));

  switch (f.sort) {
    case "price-asc":
      out.sort((a, b) => a.price - b.price);
      break;
    case "price-desc":
      out.sort((a, b) => b.price - a.price);
      break;
    case "best":
      // Shopify has no storefront sales rank here, so the house bestseller and
      // new tags stand in — flagged pieces float, the rest keep house order.
      out.sort((a, b) => rank(b) - rank(a));
      break;
    case "newest":
      out.sort((a, b) => (b.tag === "NEW" ? 1 : 0) - (a.tag === "NEW" ? 1 : 0));
      break;
  }

  // A sold-out piece must never lead the grid, whatever the sort — the first
  // card on /jewellery was a zero-inventory necklace. Array#sort is stable, so
  // this only sinks them; the chosen order survives inside each group.
  // Curated pages (the ads-only edit) opt out: the owner pins a sold-out lead
  // piece deliberately and its badge says why it can't be bought.
  if (opts?.keepSoldOutInPlace) return out;
  return out.sort((a, b) => Number(a.availableForSale === false) - Number(b.availableForSale === false));
};

const rank = (p: JewelPiece) => (p.tag === "BESTSELLER" ? 2 : p.tag === "NEW" ? 1 : 0);

const rupees = (amount: number) => `₹${Math.floor(amount).toLocaleString("en-IN")}`;

/** The price limits as a shopper reads them. */
const priceSaid = (min: number | null | undefined, max: number | null) => {
  const band = PRICE_BANDS.find((b) => (b.min ?? null) === (min ?? null) && (b.max ?? null) === (max ?? null));
  if (band) return band.label.replace("UNDER", "Under");
  if (min != null && max != null) return `${rupees(min)}–${rupees(max).slice(1)}`;
  return max != null ? `Up to ${rupees(max)}` : `From ${rupees(min ?? 0)}`;
};

/* A piece sold in two metals can stand in the list as two cards: it is one piece. */
const piecesIn = (cards: JewelPiece[]) => new Set(cards.map((card) => card.handle)).size;

const GROUPS: Array<{ group: WordGroup; title: string }> = [
  { group: "occasion", title: "Occasion" },
  { group: "style", title: "Style" },
  { group: "motif", title: "Motif" },
];

/** A word is offered once this many pieces of the tab fit it. */
const FEWEST = 2;

const TITLE = "text-[12px] leading-5 text-nf-ink/65";

/* A number keeps the room of the largest it can be, so nothing after it moves
   when it shrinks. */
const Count = ({ now, most, className = "" }: { now: number; most: number; className?: string }) => (
  <span className={`nf-count ${className}`.trim()} style={{ minWidth: `${String(most).length}ch` }}>{now}</span>
);

const Tick = ({ on, onChange, label, count, most = 0 }: { on: boolean; onChange: (on: boolean) => void; label: string; count?: number; most?: number }) => (
  <label className={`relative inline-flex min-h-[44px] items-center gap-2.5 text-[13px] ${count === 0 && !on ? "text-nf-ink/35" : "text-nf-ink"}`}>
    <input
      type="checkbox"
      checked={on}
      disabled={count === 0 && !on}
      onChange={(e) => onChange(e.target.checked)}
      className="peer absolute inset-0 m-0 h-full w-full cursor-pointer appearance-none opacity-0 disabled:cursor-default"
    />
    <span
      aria-hidden="true"
      className="grid h-[18px] w-[18px] shrink-0 place-items-center border border-nf-ink/45 text-transparent transition-colors duration-150 peer-checked:border-nf-ink peer-checked:text-nf-ink peer-disabled:border-nf-ink/20 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-nf-ink"
    >
      <Check size={13} strokeWidth={2.2} />
    </span>
    <span>
      {label}
      {count == null ? null : <Count now={count} most={most} className="ml-1.5" />}
    </span>
  </label>
);

const JewelFilterBar = ({
  pieces,
  value,
  onChange,
  quiet,
  counted = true,
}: {
  pieces: JewelPiece[];
  value: JewelFilters;
  onChange: (next: JewelFilters) => void;
  /** The looks of lib/look.ts: the bar drawn as two plain words, in the
      width its page gives it. */
  quiet?: string;
  /** The whole catalogue is here, so the pieces can be counted. */
  counted?: boolean;
}) => {
  const [open, setOpen] = useState(false);
  const bar = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const chosen = useMemo(() => wordsIn(value.tag), [value.tag]);
  const prices = pieces.map((p) => p.price);
  const ceiling = prices.length ? Math.max(...prices) : 0;
  const floor = prices.length ? Math.min(...prices) : 0;
  const priced = value.maxPrice != null || value.minPrice != null;
  const activeCount = (priced ? 1 : 0) + (value.inStockOnly ? 1 : 0) + chosen.length;

  const set = (patch: Partial<JewelFilters>) => onChange({ ...value, ...patch });
  const toggle = (word: ShopWord) => set({ tag: tagOf(chosen.includes(word) ? chosen.filter((w) => w !== word) : [...chosen, word]) });
  const clear = () => onChange({ ...emptyFilters, sort: value.sort });

  /* What each word would show with everything else that is chosen, so a number
     is never a promise the next tap breaks. A word with nothing left under it
     stays where it is, and cannot be pressed. */
  const { offered, found } = useMemo(() => {
    if (!open) return { offered: [], found: 0 };
    const still = (words: ShopWord[]) => piecesIn(applyJewelFilters(pieces, { ...value, tag: tagOf(words) }, { keepSoldOutInPlace: true }));
    return {
      offered: SHOP_WORDS.map((word) => ({ word, most: piecesIn(pieces.filter(word.fits)) }))
        .filter(({ word, most }) => chosen.includes(word) || (word.group !== "occasion" && most >= FEWEST))
        .map(({ word, most }) => ({ word, most, count: still([...chosen.filter((w) => w.group !== word.group), word]) })),
      found: still(chosen),
    };
  }, [open, pieces, value, chosen]);

  /* The panel is taller than what it leaves of the page: closed, the first
     row of what was found is on screen, not the third. */
  const show = () => {
    setOpen(false);
    window.requestAnimationFrame(() => bar.current?.scrollIntoView?.({ block: "nearest" }));
  };

  return (
    <div ref={bar} className={`scroll-mt-[164px] ${quiet ?? "mx-auto max-w-6xl px-4 sm:px-6"}`}>
      <div className={quiet ? "flex items-center justify-between gap-3" : "flex items-center justify-between gap-3 border-t border-nf-ink/10 pt-3"}>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls={open ? panelId : undefined}
          className={
            quiet
              ? `inline-flex min-h-[44px] items-center gap-2 text-[12.5px] transition-colors ${activeCount ? "font-medium text-nf-ink" : "text-nf-ink/75 hover:text-nf-ink"}`
              : `press-scale inline-flex min-h-[44px] items-center gap-2 border px-3.5 text-[10px] tracking-nf-18 transition-colors sm:px-4 sm:text-[10.5px] ${
                  activeCount ? "border-nf-ink bg-nf-ink text-nf-ivory" : "border-nf-ink/25 text-nf-ink/70 hover:border-nf-ink/60"
                }`
          }
          style={jost}
        >
          <SlidersHorizontal size={13} strokeWidth={1.6} />
          {quiet ? "Filter" : "FILTER"}
          {activeCount ? ` (${activeCount})` : ""}
        </button>

        {/* The sort menu shows its choice in the bar's small type, while the
            real <select> sits on top of it, invisible, at 16px. A phone-sized
            select (10px) made iPhones zoom the whole shop in on every tap. */}
        <label
          className={
            quiet
              ? "relative inline-flex min-h-[44px] items-center gap-1.5 text-[12.5px] text-nf-ink/75 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-nf-ink"
              : "relative inline-flex min-h-[44px] items-center gap-2 border border-nf-ink/25 px-3 text-[10px] tracking-nf-14 text-nf-ink/80 focus-within:border-nf-ink has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[color:var(--nf-focus-ring)] sm:text-[10.5px]"
          }
          style={jost}
        >
          <span className="sr-only">Sort pieces</span>
          <span aria-hidden="true" className="pointer-events-none whitespace-nowrap">
            {SORT_OPTIONS.find((o) => o.key === value.sort)?.label ?? SORT_OPTIONS[0].label}
          </span>
          <ChevronDown aria-hidden="true" size={12} strokeWidth={1.6} className="pointer-events-none shrink-0" />
          <select
            value={value.sort}
            onChange={(e) => set({ sort: e.target.value as SortKey })}
            className="absolute -inset-px cursor-pointer appearance-none bg-transparent text-base opacity-0"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.key} value={o.key}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* What is chosen, while the panel is shut: each word lets itself go. */}
      {!open && activeCount > 0 && (
        <div role="group" aria-label="Chosen filters" className="flex flex-wrap items-center gap-x-5 pb-1.5" style={jost}>
          {[
            ...(priced ? [{ key: "price", label: priceSaid(value.minPrice, value.maxPrice), drop: () => set({ minPrice: null, maxPrice: null }) }] : []),
            ...(value.inStockOnly ? [{ key: "stock", label: "In stock", drop: () => set({ inStockOnly: false }) }] : []),
            ...chosen.map((word) => ({ key: word.key, label: word.label, drop: () => toggle(word) })),
          ].map(({ key, label, drop }) => (
            <button
              key={key}
              type="button"
              onClick={drop}
              aria-label={`Remove ${label}`}
              className="inline-flex min-h-[44px] items-center gap-1.5 text-[13px] text-nf-ink"
            >
              {label}
              <X aria-hidden="true" size={12} strokeWidth={1.8} className="text-nf-ink/60" />
            </button>
          ))}
          {activeCount > 1 && (
            <button type="button" onClick={clear} className="inline-flex min-h-[44px] items-center text-[13px] text-nf-ink/70 underline underline-offset-4 hover:text-nf-ink">
              Clear all
            </button>
          )}
        </div>
      )}

      {open && (
        <div
          id={panelId}
          className="mb-5 mt-1 border-t border-nf-ink/10 pt-4 animate-in fade-in slide-in-from-top-1 duration-200 motion-reduce:animate-none"
          style={jost}
        >
          <div className="grid gap-x-12 gap-y-3 sm:grid-cols-2">
            {GROUPS.map(({ group, title }) => {
              const words = offered.filter(({ word }) => word.group === group);
              if (!words.length) return null;
              return (
                <div key={group} role="group" aria-label={title}>
                  <p aria-hidden="true" className={TITLE}>{title}</p>
                  <div className="flex flex-wrap gap-x-5">
                    {words.map(({ word, count, most }) => {
                      const on = chosen.includes(word);
                      return (
                        <button
                          key={word.key}
                          type="button"
                          aria-pressed={on}
                          disabled={counted && !count && !on}
                          onClick={() => toggle(word)}
                          className="nf-word"
                        >
                          <b data-word={word.label}>{word.label}</b>
                          {counted && <Count now={count} most={most} />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            {ceiling > floor && (
              <div>
                <p className={`${TITLE} flex justify-between gap-4`}>
                  <span>Price</span>
                  <span className="text-[13px] text-nf-ink [font-variant-numeric:tabular-nums]">
                    {priced ? priceSaid(value.minPrice, value.maxPrice) : `Up to ${rupees(ceiling)}`}
                  </span>
                </p>
                <input
                  type="range"
                  min={floor}
                  max={ceiling}
                  step={1}
                  value={Math.max(floor, Math.min(value.maxPrice ?? ceiling, ceiling))}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    set({ minPrice: null, maxPrice: v >= ceiling ? null : v });
                  }}
                  className="nf-range"
                  style={{ "--to": `${(100 * (Math.min(value.maxPrice ?? ceiling, ceiling) - floor)) / (ceiling - floor)}%` } as CSSProperties}
                  aria-label="Maximum price"
                  aria-valuetext={priced ? priceSaid(value.minPrice, value.maxPrice) : `Up to ${rupees(ceiling)}`}
                />
              </div>
            )}

            <div className="flex flex-wrap items-center gap-x-8">
              <Tick on={value.inStockOnly} onChange={(on) => set({ inStockOnly: on })} label="In stock only" />
              {offered
                .filter(({ word }) => word.group === "wear")
                .map(({ word, count, most }) => (
                  <Tick key={word.key} on={chosen.includes(word)} onChange={() => toggle(word)} label={word.label} count={counted ? count : undefined} most={most} />
                ))}
            </div>
          </div>

          <div className="mt-4 flex items-center gap-6">
            <button
              type="button"
              onClick={show}
              className="press-scale min-h-[48px] flex-1 border border-nf-ink px-6 text-[12px] tracking-nf-16 text-nf-ink transition-colors duration-200 hover:bg-nf-ink hover:text-nf-ivory sm:flex-none sm:px-10"
            >
              {!counted ? "SHOW PIECES" : !found ? "NO PIECES MATCH" : `SHOW ${found} ${found === 1 ? "PIECE" : "PIECES"}`}
            </button>
            {activeCount > 0 && (
              <button type="button" onClick={clear} className="inline-flex min-h-[44px] items-center text-[13px] text-nf-ink/70 underline underline-offset-4 hover:text-nf-ink">
                Clear all
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default JewelFilterBar;
