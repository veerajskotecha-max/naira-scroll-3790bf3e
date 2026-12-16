import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import type { JewelPiece } from "@/data/jewellery";
import { SQUARE_HANDLES } from "@/data/squareBracelet";
import { squareBraceletSnapshot } from "@/data/squareBraceletSnapshot";
import { fromShopify } from "@/hooks/useLiveJewellery";
import { groupsOf, type SquareGroup } from "@/lib/squareBracelet";
import { isJewelleryProduct } from "@/lib/isJewelleryProduct";
import { presentJewellery } from "@/lib/jewelleryPresentation";
import { fetchShopifyProductByHandle } from "@/lib/shopify";

/** The id of the script the pre-built page carries its colours in. */
export const SQUARE_EMBED_ID = "nf-square";

/*
  The Baguette Bracelet page's loading (hooks/useBaguetteColours), for these
  thirteen listings: what the pre-built page knew first, else the bundled
  copy, then Shopify's own answer, asked listing by listing with the colour
  the page opens on first.
*/
const readEmbedded = (): JewelPiece[] | null => {
  if (typeof document === "undefined") return null;
  try {
    const data = JSON.parse(document.getElementById(SQUARE_EMBED_ID)?.textContent || "null") as { pieces?: JewelPiece[] } | null;
    return Array.isArray(data?.pieces) && data.pieces.length ? data.pieces : null;
  } catch {
    return null;
  }
};

const fetchColours = async (lead: string): Promise<Array<JewelPiece | null>> => {
  const first = SQUARE_HANDLES.includes(lead) ? lead : SQUARE_HANDLES[0];
  const ask = async (handle: string) => {
    const node = await fetchShopifyProductByHandle(handle);
    return node && isJewelleryProduct(node) ? fromShopify(node, SQUARE_HANDLES.indexOf(handle)) : null;
  };
  const opened = await ask(first);
  const rest = await Promise.all(SQUARE_HANDLES.filter((handle) => handle !== first).map(ask));
  return [opened, ...rest];
};

/**
 * The two groups and their colours, in the advert's order: from Shopify once
 * it has answered; until then from the pre-built page, else from the bundled
 * copy (data/squareBraceletSnapshot), so the page draws at once either way.
 * `lead` is the listing the page opens on, asked for first.
 */
export const useSquareColours = (lead: string): { groups: SquareGroup[]; isLive: boolean } => {
  const embedded = useMemo(readEmbedded, []);
  const { data } = useQuery({
    queryKey: ["square-bracelet-colours"],
    queryFn: () => fetchColours(lead),
    /* Stock reads live, as the catalogue's does: fresh for 30 s, read again
       on coming back to the tab, every 5 minutes while open. */
    staleTime: 1000 * 30,
    refetchInterval: 1000 * 60 * 5,
    refetchIntervalInBackground: false,
    retry: 1,
  });
  const groups = useMemo(
    () => groupsOf((data ?? embedded ?? squareBraceletSnapshot).map((piece) => presentJewellery(piece))),
    [data, embedded],
  );
  return { groups, isLive: Boolean(data) };
};
