/* A small square of the metal or stone beside its name. These picture the
   pieces themselves (a ruby, an emerald), not the brand's palette. */
const SWATCHES: Array<[RegExp, string]> = [
  [/rose/i, "#d7a593"],
  [/gold/i, "#c9a55a"],
  [/silver|rhodium/i, "#c8ccd2"],
  [/crystal|clear/i, "#eef3f6"],
  [/ruby/i, "#9b1b30"],
  [/emerald/i, "#1f7a4d"],
  [/light amethyst/i, "#b9a0d6"],
  [/amethyst/i, "#7b4fa0"],
  [/sapphire/i, "#2d4f9e"],
  [/aquamarine/i, "#7fc8d6"],
  [/peridot/i, "#a3c14a"],
  [/topaz/i, "#e0a64a"],
  [/garnet/i, "#7a1f2b"],
  [/blue zircon/i, "#3ba7c9"],
];

export const swatchOf = (value: string) => SWATCHES.find(([pattern]) => pattern.test(value))?.[1];
