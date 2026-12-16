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

  `stone` is the colour's swatch: one of its own stones, cut from its
  listing's close photograph (the "macro detail", named by its file) by the
  Shopify CDN, a square of `size` pixels from `left`, `top` in that
  photograph's own pixels. One stone in its claws, so the swatch shows the
  stone's real colour and its cut, square or round; Confetti's shows three of
  its colours. The listings were photographed at different times and their
  close photographs do not share one frame, so each colour has its own
  square. Should a listing's photograph be replaced, its swatch falls back to
  `tint`, the stone's colour drawn flat, as it shows until the photograph
  arrives (lib/squareBracelet `stoneOf`).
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

/** One stone, cut from a listing's close photograph: a square of `size` pixels at `left`, `top`. */
export type StoneCut = { photo: string; left: number; top: number; size: number };

export const SQUARE_GROUPS = [
  {
    name: "Square",
    title: "Square Bracelet",
    colours: [
      { colour: "Green", handle: "emerald-carre-bracelet", tint: GREEN, stone: { photo: "4e4babbd-c736-4eea-89b9-73037211732f.jpg", left: 445, top: 305, size: 330 } },
      { colour: "Blue", handle: "sapphire-carre-bracelet", tint: BLUE, stone: { photo: "sapphire-carre-bracelet-04.jpg", left: 435, top: 305, size: 330 } },
      { colour: "Blush", handle: "blush-carre-bracelet", tint: BLUSH, stone: { photo: "blush-carre-bracelet-04.jpg", left: 440, top: 385, size: 330 } },
      { colour: "Violet", handle: "amethyst-carre-bracelet", tint: VIOLET, stone: { photo: "amethyst-carre-bracelet-04.jpg", left: 440, top: 385, size: 330 } },
      { colour: "Noir", handle: "noir-carre-bracelet", tint: NOIR, stone: { photo: "noir-carre-bracelet-04.jpg", left: 445, top: 615, size: 330 } },
      { colour: "Lilac", handle: "lilac-carre-bracelet", tint: LILAC, stone: { photo: "lilac-carre-bracelet-04.jpg", left: 445, top: 615, size: 330 } },
      { colour: "Confetti", handle: "confetti-carre-bracelet", tint: CONFETTI, stone: { photo: "confetti-carre-bracelet-04.jpg", left: 550, top: 420, size: 560 } },
    ],
  },
  {
    name: "Round",
    title: "Round Bracelet",
    colours: [
      { colour: "Clear", handle: "riviere-classique-bracelet", tint: CLEAR, stone: { photo: "046759ce-7779-4783-8ba0-aa4f1d0feb2a.jpg", left: 320, top: 770, size: 250 } },
      { colour: "Navy", handle: "navy-riviere-classique-bracelet", tint: NAVY, stone: { photo: "navy-riviere-classique-bracelet-04.jpg", left: 325, top: 765, size: 250 } },
      { colour: "Violet", handle: "amethyst-riviere-classique-bracelet", tint: VIOLET, stone: { photo: "amethyst-riviere-classique-bracelet-04.jpg", left: 325, top: 765, size: 250 } },
      { colour: "Rouge", handle: "rouge-riviere-classique-bracelet", tint: ROUGE, stone: { photo: "rouge-riviere-classique-bracelet-04.jpg", left: 325, top: 765, size: 250 } },
      { colour: "Green", handle: "vert-riviere-bracelet", tint: GREEN, stone: { photo: "vert-riviere-bracelet-04.jpg", left: 610, top: 505, size: 270 } },
      { colour: "Pink", handle: "pink-riviere-classique-bracelet", tint: PINK, stone: { photo: "pink-riviere-classique-bracelet-04.jpg", left: 325, top: 765, size: 250 } },
    ],
  },
] as const satisfies ReadonlyArray<{
  name: SquareGroupName;
  title: string;
  colours: ReadonlyArray<{ colour: string; handle: string; tint: string; stone: StoneCut }>;
}>;

export const SQUARE_HANDLES: readonly string[] = SQUARE_GROUPS.flatMap((group) => group.colours.map((entry) => entry.handle));
