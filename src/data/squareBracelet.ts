/*
  The square and round tennis bracelets' colours, for their landing page
  (/square-bracelet), the page the adverts for them link to (the owner,
  16 Dec 2026: "a copy of the baguette page with two colour groups").

  Shopify sells each colour as a listing of its own, so nothing in the shop
  says they belong together. This list does: which listings belong, what each
  colour is called on the page, and the order, in the two groups and the
  words the owner gave them:

    Square: Green, Blue, Blush, Violet, Noir, Lilac, Confetti
    Round:  Clear, Navy, Violet, Rouge, Green, Pink

  Square is the Carré Bracelet: princess cut stones in square claws. Round is
  the Rivière Classique Bracelet (round stones of about 3.5mm, box clasp) and,
  for Green, the Rivière Bracelet (round stones of about 4mm, fold over
  clasp), as Rivière Classique has no green. The page draws every colour's
  stone size, clasp and price from its own listing, so the two never read as
  one design.

  Everything else on the page is the listing's own, read from Shopify. To add
  or retire a colour, change this list, then regenerate the first-paint copy:

    npx vite-node scripts/generate-square-snapshot.ts

  (the catalogue's generator, scripts/generate-jewellery-snapshot.ts, writes
  it too; squareBraceletSnapshot.test.ts fails until one of them is run).

  `tint` is the colour's swatch: the stone's colour, as the product pages'
  colour rows draw it, not the brand's palette.
*/
export const SQUARE_PATH = "/square-bracelet";

const CLEAR = "#ECE8DF";
const VIOLET = "#8F72C4";
const LILAC = "#B9A0D6";
const PINK = "#D98EA6";
const BLUSH = "#E8B9C0";
const ROUGE = "#B9143F";
const GREEN = "#1F7A4D";
const BLUE = "#2D4F9E";
const NAVY = "#2C4585";
const NOIR = "#23262C";
const CONFETTI = `linear-gradient(135deg, ${GREEN} 0 17%, ${PINK} 17% 34%, #E3C04D 34% 50%, ${BLUE} 50% 67%, ${VIOLET} 67% 84%, ${ROUGE} 84%)`;

export type SquareGroupName = "Square" | "Round";

export const SQUARE_GROUPS = [
  {
    name: "Square",
    title: "Square Bracelet",
    colours: [
      { colour: "Green", handle: "emerald-carre-bracelet", tint: GREEN },
      { colour: "Blue", handle: "sapphire-carre-bracelet", tint: BLUE },
      { colour: "Blush", handle: "blush-carre-bracelet", tint: BLUSH },
      { colour: "Violet", handle: "amethyst-carre-bracelet", tint: VIOLET },
      { colour: "Noir", handle: "noir-carre-bracelet", tint: NOIR },
      { colour: "Lilac", handle: "lilac-carre-bracelet", tint: LILAC },
      { colour: "Confetti", handle: "confetti-carre-bracelet", tint: CONFETTI },
    ],
  },
  {
    name: "Round",
    title: "Round Bracelet",
    colours: [
      { colour: "Clear", handle: "riviere-classique-bracelet", tint: CLEAR },
      { colour: "Navy", handle: "navy-riviere-classique-bracelet", tint: NAVY },
      { colour: "Violet", handle: "amethyst-riviere-classique-bracelet", tint: VIOLET },
      { colour: "Rouge", handle: "rouge-riviere-classique-bracelet", tint: ROUGE },
      { colour: "Green", handle: "vert-riviere-bracelet", tint: GREEN },
      { colour: "Pink", handle: "pink-riviere-classique-bracelet", tint: PINK },
    ],
  },
] as const satisfies ReadonlyArray<{
  name: SquareGroupName;
  title: string;
  colours: ReadonlyArray<{ colour: string; handle: string; tint: string }>;
}>;

export const SQUARE_HANDLES: readonly string[] = SQUARE_GROUPS.flatMap((group) => group.colours.map((entry) => entry.handle));
