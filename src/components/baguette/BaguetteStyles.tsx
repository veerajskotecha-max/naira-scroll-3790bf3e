import css from "./baguette.css?inline";

/*
  The Baguette Bracelet landing page's own rules (baguette.css), written into
  the page after the clean system's and the renewed layer's, as those are: the
  pre-built page carries them in its HTML and the first paint is already right.
*/
/* It stands on white and in the letters of every other page of the shop, for as
   long as this page is open: the clean system's two grounds, its headings in the
   shop's capitals and its buttons in plain words. Where things stand is unchanged. */
const WHITE = `
.nf-clean { --nc-ivory: #FFFFFF; --nc-linen: #F7F5F3; --nc-font: "Naira Sans", "Naira Room", "Jost", system-ui, sans-serif; }
.nf-clean :is(.nc-title, .nc-heading) { font: 400 16px/24px "Velista", "Naira Sans", "Jost", serif; letter-spacing: .06em; text-transform: uppercase; font-variant-ligatures: none; -webkit-text-stroke: .3px currentColor; }
.nf-clean .nc-title { font-size: 21px; line-height: 30px; letter-spacing: .045em; }
.nf-clean .nc-btn { font-size: 15px; letter-spacing: 0; text-transform: none; }
.nf-clean :is(.nc-btn--sm, .rn-bar .nc-btn) { font-size: 14px; letter-spacing: 0; }
@media (min-width: 768px) { .nf-clean .nc-title { font-size: 28px; line-height: 38px; } .nf-clean .nc-heading { font-size: 18px; line-height: 26px; } }
`;
const BaguetteStyles = () => <style data-nf-baguette="" dangerouslySetInnerHTML={{ __html: css + WHITE }} />;

export default BaguetteStyles;
