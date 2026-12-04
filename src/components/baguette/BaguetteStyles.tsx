import css from "./baguette.css?inline";

/*
  The Baguette Bracelet landing page's own rules (baguette.css), written into
  the page after the clean system's and the renewed layer's, as those are: the
  pre-built page carries them in its HTML and the first paint is already right.
*/
const BaguetteStyles = () => <style data-nf-baguette="" dangerouslySetInnerHTML={{ __html: css }} />;

export default BaguetteStyles;
