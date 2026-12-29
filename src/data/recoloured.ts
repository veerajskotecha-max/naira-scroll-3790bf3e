/*
  Photographs in which a piece was photographed in one colour or metal and
  coloured to show it in another. The product page says so on each of them
  (Recoloured in components/calm/bits.tsx). They stand here by the picture's own
  file, with what it was photographed in and what it shows: a new photograph
  has a new name, so the words go when the picture goes.
*/
export const RECOLOURED: Readonly<Record<string, readonly [was: string, now: string]>> = {
  "baguette-eternity-band-ruby-worn-95a769b3.webp": ["Emerald", "Ruby"],
  "baguette-eternity-band-amethyst-worn-a84baf3b.webp": ["Emerald", "Amethyst"],
  "baguette-huggies-crystal-worn-e6df19a6.webp": ["Ruby", "Crystal"],
  "baguette-huggies-emerald-worn-77970995.webp": ["Ruby", "Emerald"],
  "baguette-huggies-amethyst-worn-24b806f5.webp": ["Ruby", "Amethyst"],
  "baguette-tennis-bracelet-crystal-20adca9e.webp": ["Ruby", "Crystal"],
  "chain-drop-dome-ring-silver-worn-31041022.webp": ["Gold", "Silver"],
  "clover-garland-bracelet-sky-blue-28771928.webp": ["Pink", "Sky Blue"],
  "crystal-filament-bracelet-silver-00c5cae2.webp": ["Rose tone", "Silver"],
  "crystal-filament-bracelet-silver-close-up-4f7ae231.webp": ["Rose tone", "Silver"],
  "crystal-filament-bracelet-silver-whole-d7095327.webp": ["Rose tone", "Silver"],
  "droplet-open-ring-gold-worn-8ae588ae.webp": ["Silver", "Gold"],
  "granule-dome-ring-silver-7ce39525.webp": ["Gold", "Silver"],
  "kiss-knot-bangle-silver-close-up-90f84696.webp": ["Gold", "Silver"],
  "kiss-knot-bangle-silver-ad1e98ca.webp": ["Gold", "Silver"],
  "mesh-band-ring-silver-worn-484617cb.webp": ["Gold", "Silver"],
  "north-star-bangle-gold-worn-160c0e9c.webp": ["Silver", "Gold"],
  "petal-flower-studs-silver-worn-d2c05837.webp": ["Gold", "Silver"],
  "star-point-band-silver-worn-ff2a78df.webp": ["Gold", "Silver"],
  "tubogas-dome-ring-silver-worn-8d224bad.webp": ["Gold", "Silver"],
  "tubogas-dome-ring-silver-70a77d9e.webp": ["Gold", "Silver"],
  "watch-link-ring-silver-worn-6c9f57ba.webp": ["Gold", "Silver"],
};

/** What it was photographed in and what it shows, or nothing for a photograph as it was taken. */
export const recolouredOf = (src?: string) => RECOLOURED[src?.split("#")[0].split("/").pop() ?? ""];
