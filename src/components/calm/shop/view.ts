import { isToneKey } from "@/lib/tone";
import { wordsIn } from "@/lib/shopFilters";
import { plain, type Kind, type Sort, type View } from "../All";
import { index } from "./catalogue";

/*
  How a list is looked at, in its address: what it is narrowed down to, in
  which order, and what it may cost. The names are the shop's own from before,
  so every link to a part of the shop still opens it.
*/
const SORTS: Record<string, Sort> = { best: "best", featured: "best", newest: "new", "price-asc": "low", "price-desc": "high" };
const said = new Map(Object.entries(SORTS).map(([name, sort]) => [sort, name]));
const known = new Set(index.words.map((w) => w.key));
const PRICED = /^p\d$/;

const bound = (value: string | null) => {
  const n = value?.trim() ? Number(value) : NaN;
  return Number.isFinite(n) && n >= 0 ? n : undefined;
};
const same = (a: string[], b: string[]) => a.length === b.length && a.every((x, i) => x === b[i]);

/** `was`: how it was looked at before. What has not changed of that stays the very same. */
export const viewOf = (params: URLSearchParams, on: boolean, was?: View): View => {
  const tag = params.get("tag");
  const words = [...wordsIn(tag).map((w) => w.key), ...(tag ?? "").split(",").filter((w) => PRICED.test(w))].filter((w) => known.has(w));
  const tones = [...new Set((params.get("tone") ?? "").split(",").filter(isToneKey))] as string[];
  const [over, under] = [bound(params.get("over")), bound(params.get("under"))];
  const price = over !== undefined || under !== undefined ? { ...(over !== undefined && { over }), ...(under !== undefined && { under }) } : undefined;
  return {
    on,
    words: was && same(was.words, words) ? was.words : words,
    tones: was && same(was.tones, tones) ? was.tones : tones,
    stock: params.get("stock") === "in",
    sort: SORTS[params.get("sort") ?? "best"] ?? "best",
    price: was?.price && price && was.price.over === price.over && was.price.under === price.under ? was.price : price,
  };
};

/** The same address, looked at in this way. What it says besides (where she came from) stays in it. */
export const paramsOf = (view: View, from?: URLSearchParams): URLSearchParams => {
  const to = new URLSearchParams(from);
  const put = (name: string, value?: string | null) => (value ? to.set(name, value) : to.delete(name));
  put("tag", view.words.join(","));
  put("tone", view.tones.join(","));
  put("stock", view.stock ? "in" : null);
  put("sort", view.sort === "best" ? null : said.get(view.sort));
  put("over", view.price?.over === undefined ? null : String(view.price.over));
  put("under", view.price?.under === undefined ? null : String(view.price.under));
  return to;
};
export const searchOf = (view: Partial<View>) => {
  const to = paramsOf({ ...plain, ...view }).toString();
  return to && `?${to}`;
};

/** What the list is called that she comes from: its kind, and what it was narrowed down to. */
export const nameOf = (kind: Kind, view: View, title?: string) => {
  const words = index.words.filter((w) => view.words.includes(w.key));
  const styles = words.filter((w) => w.group === "style");
  const rest = [...index.marks.filter((m) => view.tones.includes(m.key)).map((m) => m.say), ...words.filter((w) => w.group !== "style").map((w) => w.label), ...(view.price ? ["price"] : [])];
  const name = title ?? (kind === "All" ? "Shop all" : styles.length === 1 ? styles[0].label : kind);
  return rest.length === 1 && !view.price ? `${name}, ${rest[0].toLowerCase()}` : rest.length ? `${name}, filtered` : name;
};
