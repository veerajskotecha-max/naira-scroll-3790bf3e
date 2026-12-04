import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import type { JewelPiece } from "@/data/jewellery";
import { BAGUETTE_HANDLES } from "@/data/baguetteBracelet";
import { baguetteBraceletSnapshot } from "@/data/baguetteBraceletSnapshot";
import { fromShopify } from "@/hooks/useLiveJewellery";
import { coloursOf, type BaguetteColour } from "@/lib/baguetteBracelet";
import { isJewelleryProduct } from "@/lib/isJewelleryProduct";
import { presentJewellery } from "@/lib/jewelleryPresentation";
import { fetchShopifyProductByHandle } from "@/lib/shopify";

/** The id of the script the pre-built page carries its colours in. */
export const BAGUETTE_EMBED_ID = "nf-baguette";

/*
  What the pre-built page knew about its colours, read by the first render (as
  the product page reads its piece, JewelDetailNext `readEmbeddedPiece`): the
  listings as Shopify had them at the last Publish. Without it the first
  render would fall back to the bundled copy, which can be older, and a price
  changed in between would be drawn right, then wrong, then right again.
*/
const readEmbedded = (): JewelPiece[] | null => {
  if (typeof document === "undefined") return null;
  try {
    const data = JSON.parse(document.getElementById(BAGUETTE_EMBED_ID)?.textContent || "null") as { pieces?: JewelPiece[] } | null;
    return Array.isArray(data?.pieces) && data.pieces.length ? data.pieces : null;
  } catch {
    return null;
  }
};

/*
  The colours' listings, asked of Shopify one by one (about 2 KB each) rather
  than as the whole catalogue (430 KB), which this page has no other use for.
  The colour the page opens on goes first and alone: its answer is the one on
  screen, and by the time the others are asked the browser has already cleared
  the request with Shopify once and does not ask again for each.
  A listing Shopify no longer has comes back null and is not offered.
*/
const fetchColours = async (lead: string): Promise<Array<JewelPiece | null>> => {
  const first = BAGUETTE_HANDLES.includes(lead) ? lead : BAGUETTE_HANDLES[0];
  const ask = async (handle: string) => {
    const node = await fetchShopifyProductByHandle(handle);
    return node && isJewelleryProduct(node) ? fromShopify(node, BAGUETTE_HANDLES.indexOf(handle)) : null;
  };
  const opened = await ask(first);
  const rest = await Promise.all(BAGUETTE_HANDLES.filter((handle) => handle !== first).map(ask));
  return [opened, ...rest];
};

/**
 * The bracelet's colours, in the advert's order: from Shopify once it has
 * answered; until then from the pre-built page, else from the bundled copy
 * (data/baguetteBraceletSnapshot), so the page draws at once either way.
 * `lead` is the listing the page opens on, asked for first.
 */
export const useBaguetteColours = (lead: string): { colours: BaguetteColour[]; isLive: boolean } => {
  const embedded = useMemo(readEmbedded, []);
  const { data } = useQuery({
    queryKey: ["baguette-bracelet-colours"],
    queryFn: () => fetchColours(lead),
    /* Stock reads live, as the catalogue's does (useLiveJewellery): fresh for
       30 s, read again on coming back to the tab, every 5 minutes while open. */
    staleTime: 1000 * 30,
    refetchInterval: 1000 * 60 * 5,
    refetchIntervalInBackground: false,
    retry: 1,
  });
  const colours = useMemo(
    () => coloursOf((data ?? embedded ?? baguetteBraceletSnapshot).map((piece) => presentJewellery(piece))),
    [data, embedded],
  );
  return { colours, isLive: Boolean(data) };
};
