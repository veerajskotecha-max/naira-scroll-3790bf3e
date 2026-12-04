import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import type { JewelPiece } from "@/data/jewellery";
import { NOCTURNE_HANDLES } from "@/data/boldNocturneSet";
import { boldNocturneSetSnapshot } from "@/data/boldNocturneSetSnapshot";
import { orderSet, setFromNodes } from "@/lib/boldNocturneSet";
import { fetchShopifyProductByHandle, type ShopifyProductNode } from "@/lib/shopify";

/** The id of the script the pre-built page carries its pieces in. */
export const NOCTURNE_EMBED_ID = "nf-nocturne-set";

/*
  What the pre-built page knew about the set, read by the first render: the
  listings as Shopify had them at the last Publish. Without it the first
  render would fall back to the bundled copy, which can be older, and a price
  changed in between would be drawn right, then wrong, then right again.
*/
const readEmbedded = (): JewelPiece[] | null => {
  if (typeof document === "undefined") return null;
  try {
    const data = JSON.parse(document.getElementById(NOCTURNE_EMBED_ID)?.textContent || "null") as { pieces?: JewelPiece[] } | null;
    return Array.isArray(data?.pieces) && data.pieces.length ? data.pieces : null;
  } catch {
    return null;
  }
};

/*
  The three listings, asked of Shopify one by one (about 2 KB each) rather
  than as the whole catalogue (430 KB), which the set view has no other use
  for. The first goes alone: by the time the others are asked the browser has
  cleared the request with Shopify once and does not ask again for each.
*/
const fetchSet = async (): Promise<JewelPiece[]> => {
  const [first, ...rest] = NOCTURNE_HANDLES;
  const lead = await fetchShopifyProductByHandle(first);
  const others: Array<ShopifyProductNode | null> = await Promise.all(rest.map((handle) => fetchShopifyProductByHandle(handle)));
  return setFromNodes([lead, ...others]);
};

/**
 * The set's pieces: from Shopify once it has answered; until then from the
 * pre-built page, else from the bundled copy (data/boldNocturneSetSnapshot),
 * so the set view draws all three at once either way.
 */
export const useBoldNocturneSet = (): { pieces: JewelPiece[]; isLive: boolean } => {
  const embedded = useMemo(readEmbedded, []);
  const { data } = useQuery({
    queryKey: ["bold-nocturne-set"],
    queryFn: fetchSet,
    /* Stock reads live, as the catalogue's does (useLiveJewellery): fresh for
       30 s, read again on coming back to the tab, every 5 minutes while open. */
    staleTime: 1000 * 30,
    refetchInterval: 1000 * 60 * 5,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: true,
    retry: 1,
  });
  const pieces = useMemo(() => data ?? orderSet(embedded ?? boldNocturneSetSnapshot), [data, embedded]);
  return { pieces, isLive: Boolean(data) };
};
