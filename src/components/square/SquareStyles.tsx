import css from "./square.css?inline";

/*
  The square and round bracelets' landing page's own rules (square.css),
  written into the page after the baguette page's, which it builds on: the
  pre-built page carries them in its HTML and the first paint is already right.
*/
const SquareStyles = () => <style data-nf-square="" dangerouslySetInnerHTML={{ __html: css }} />;

export default SquareStyles;
