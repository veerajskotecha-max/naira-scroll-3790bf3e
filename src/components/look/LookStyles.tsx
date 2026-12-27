import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import css from "./look.css?inline";
import show from "./show.css?inline";
import gem from "./gem.css?inline";
import bag from "./bag.css?inline";
import blocks from "./bagblocks.css?inline";
import white from "./white.css?inline";
import { useLook } from "@/lib/look";
import { routeKeyFor, type RouteKey } from "@/lib/routeCode";
import { endLandingAtFirstPress } from "@/lib/showMotion";

/*
  The stylesheet of the shop's look (lib/look.ts), written into every page,
  the pre-built ones included, so the first thing drawn is already in it.
  "Showpiece" (c) is Atelier's rules plus its own (show.css), its colour
  marks (gem.css), the white the bag stands on wherever it opens (bag.css) and
  the blocks the bag is built of (bagblocks.css).
  A visit in the former look (?look=now) gets none of it.

  Shop All and the product pages stand on white (white.css), every other page
  on the ivory: that sheet is written only while one of them is open. The old
  /product/ and /products/ links count too, as they lead to a product page.
*/
const ON_WHITE: readonly (RouteKey | null)[] = ["Jewellery", "JewelDetailNext", "ProductDetail"];

const LookStyles = () => {
  const look = useLook();
  const { pathname } = useLocation();
  useEffect(endLandingAtFirstPress, []);
  if (look === "now") return null;
  return (
    <>
      <style data-nf-look="" dangerouslySetInnerHTML={{ __html: look === "c" ? css + show + gem + bag + blocks : css }} />
      {look === "c" && ON_WHITE.includes(routeKeyFor(pathname)) && <style data-nf-white="" dangerouslySetInnerHTML={{ __html: white }} />}
    </>
  );
};

export default LookStyles;
