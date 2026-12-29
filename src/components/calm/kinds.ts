/** The kinds of pieces, as the shop is divided; the first is all of it. */
export const KINDS = ["All", "Earrings", "Necklaces", "Bracelets", "Rings"] as const;
export type Kind = (typeof KINDS)[number];
