/*
  The Baguette Bracelet's colours, for its landing page (/baguette-bracelet).

  Shopify sells each colour as a listing of its own (seven, listed 3 Dec 2026,
  one price, one length), so nothing in the shop says they are one bracelet.
  This list does: which listings belong, what each colour is called, and their
  order. The names and the order are the launch advert's ("Violet, Silver,
  Navy, Pink, Clear, Rouge, Noir"), so a shopper who taps the advert finds the
  same words in the same places.

  Everything else on the page is the listing's own, read from Shopify: the
  price, the stock, the photographs and the words about each colour. To add or
  retire a colour, change this list, then regenerate the first-paint copy:

    npx vite-node scripts/generate-baguette-snapshot.ts

  (the catalogue's generator, scripts/generate-jewellery-snapshot.ts, writes
  it too; baguetteBraceletSnapshot.test.ts fails until one of them is run).

  `tint` is what a colour's swatch shows until its photograph has arrived. It
  pictures the stone, not the brand's palette.
*/
export const BAGUETTE_PATH = "/baguette-bracelet";

export const BAGUETTE_COLOURS = [
  { colour: "Violet", handle: "amethyst-baguette-bracelet", tint: "#8F72C4" },
  { colour: "Silver", handle: "crystal-baguette-bracelet-silver", tint: "#DCDAD6" },
  { colour: "Navy", handle: "navy-baguette-bracelet", tint: "#2C4585" },
  { colour: "Pink", handle: "pink-baguette-bracelet", tint: "#D98EA6" },
  { colour: "Clear", handle: "crystal-baguette-bracelet", tint: "#ECE8DF" },
  { colour: "Rouge", handle: "rouge-baguette-bracelet", tint: "#B9143F" },
  { colour: "Noir", handle: "noir-baguette-bracelet", tint: "#23262C" },
] as const;

export const BAGUETTE_HANDLES: readonly string[] = BAGUETTE_COLOURS.map((entry) => entry.handle);
