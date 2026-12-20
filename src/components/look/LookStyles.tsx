import css from "./look.css?inline";
import show from "./show.css?inline";
import gem from "./gem.css?inline";
import { useLook } from "@/lib/look";

/*
  PREVIEW ONLY (see lib/look.ts). The stylesheet of the looks under review,
  written into the page only while one of them is being previewed: a shopper
  today never downloads a rule of it. "Showpiece" (c) is Atelier's rules plus
  its own (show.css) and its colour marks (gem.css).
*/
const LookStyles = () => {
  const look = useLook();
  if (look === "now") return null;
  return <style data-nf-look="" dangerouslySetInnerHTML={{ __html: look === "c" ? css + show + gem : css }} />;
};

export default LookStyles;
