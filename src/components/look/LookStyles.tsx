import { useEffect } from "react";
import css from "./look.css?inline";
import show from "./show.css?inline";
import gem from "./gem.css?inline";
import { useLook } from "@/lib/look";
import { endLandingAtFirstPress } from "@/lib/showMotion";

/*
  The stylesheet of the shop's look (lib/look.ts), written into every page,
  the pre-built ones included, so the first thing drawn is already in it.
  "Showpiece" (c) is Atelier's rules plus its own (show.css) and its colour
  marks (gem.css). A visit in the former look (?look=now) gets none of it.
*/
const LookStyles = () => {
  const look = useLook();
  useEffect(endLandingAtFirstPress, []);
  if (look === "now") return null;
  return <style data-nf-look="" dangerouslySetInnerHTML={{ __html: look === "c" ? css + show + gem : css }} />;
};

export default LookStyles;
