/*
  PREVIEW ONLY (lib/look.ts). The widths the two looks share between the
  shop pages, so a category page and Shop All line up.
    a, "Quiet":   photographs edge to edge, a hairline between them.
    b, "Atelier": a little air round each photograph.
    c, "Showpiece": Quiet's edge-to-edge grid, a little more room between rows.
*/
export const LOOK_WRAP = {
  a: "px-3 sm:px-6",
  b: "mx-auto max-w-[1320px] px-3 sm:px-6",
  c: "px-3 sm:px-6",
} as const;

export const LOOK_GRID = {
  a: "grid grid-cols-2 gap-x-0.5 gap-y-5 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-1 lg:gap-y-9",
  b: "mx-auto grid max-w-[1320px] grid-cols-2 gap-x-3 gap-y-4 px-3 sm:gap-x-5 sm:px-6 lg:grid-cols-3 lg:gap-x-7 lg:gap-y-9",
  c: "grid grid-cols-2 gap-x-0.5 gap-y-6 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-1 lg:gap-y-10",
} as const;
