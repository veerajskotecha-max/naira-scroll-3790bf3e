/*
  The Bold Nocturne set, for its landing page (/bold-nocturne-set), the page
  its adverts link to ("WEAR BOTH." on the drops and the bracelet).

  The set is not a product. Shopify sells three listings, each with its own
  stock, and the page sells exactly those through the shared bag, so stock
  comes off each listing once, at Shopify's checkout. A "set" listing with
  stock of its own would sell pieces the three listings also count, which is
  the double order the owner asked us to rule out (4 Dec 2026).

  This list says which listings belong and in what order: the advert's two
  first, the chain last. Everything else on the page is the listing's own,
  read from Shopify. After changing it, regenerate the first-paint copy:

    npx vite-node scripts/generate-nocturne-snapshot.ts
*/
export const NOCTURNE_PATH = "/bold-nocturne-set";

export const NOCTURNE_HANDLES = ["bold-nocturne-drops", "bold-nocturne-bracelet", "bold-nocturne-chain"] as const;
