import css from "./look.css?inline";
import { useLook } from "@/lib/look";

/*
  PREVIEW ONLY (see lib/look.ts). The stylesheet of the two looks under
  review, written into the page only while one of them is being previewed:
  a shopper today never downloads a rule of it.
*/
const LookStyles = () => (useLook() === "now" ? null : <style data-nf-look="" dangerouslySetInnerHTML={{ __html: css }} />);

export default LookStyles;
