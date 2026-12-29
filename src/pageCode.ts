import { lazyRoute, type LazyRoute } from "./lib/lazyRoute";
import { NEW_LOOK } from "./lib/newLook";
import { routeKeyFor, type RouteKey } from "./lib/routeCode";

/*
  Every route is code-split, the homepage included: main.tsx loads the landing
  route's code before React's first render (see lib/lazyRoute.ts), so a split
  costs that page nothing — and the homepage's hero, lookbook and GSAP no
  longer ride along in the first download of every other page.
*/
/* The new look (lib/newLook): the whole shop and its collections are one page. Where a
   visit begins on the page of a piece, that page's code comes together with what the piece
   is made from; from then on the code alone is waited for. */
const LANDED = typeof window === "undefined" ? "" : window.location.pathname;
const CalmShop = lazyRoute(() => import("./pages/CalmShop.tsx"));
const CalmPiece = lazyRoute(async () => {
  const [page, { prepare }] = await Promise.all([import("./pages/CalmPiece.tsx"), import("./components/calm/shop/files")]);
  if (window.location.pathname === LANDED) await prepare(LANDED);
  return page;
});

export const Index = NEW_LOOK ? lazyRoute(() => import("./pages/CalmHome.tsx")) : lazyRoute(() => import("./pages/Index.tsx"));
export const ProductDetail = lazyRoute(() => import("./pages/ProductDetail.tsx"));
// Unknown / retired URLs land on a brand "Coming soon" page instead of a raw 404.
export const CatchAll = lazyRoute(() => import("./pages/CatchAll.tsx"));
export const MadeForYou = lazyRoute(() => import("./pages/MadeForYou.tsx"));
export const Jewellery = NEW_LOOK ? CalmShop : lazyRoute(() => import("./pages/Jewellery.tsx"));
// The product page (/jewellery/:handle; also at /preview/jewellery/:handle).
export const JewelDetailNext = NEW_LOOK ? CalmPiece : lazyRoute(() => import("./pages/JewelDetailNext.tsx"));
export const Concepts = lazyRoute(() => import("./pages/Concepts.tsx"));
export const RingLab = lazyRoute(() => import("./pages/RingLab.tsx"));
export const RingExample = lazyRoute(() => import("./pages/RingExample.tsx"));
export const ContactUs = lazyRoute(() => import("./pages/ContactUs.tsx"));
export const PrivacyPolicy = lazyRoute(() => import("./pages/PrivacyPolicy.tsx"));
export const TermsOfService = lazyRoute(() => import("./pages/TermsOfService.tsx"));
export const ExchangeReturnPolicy = lazyRoute(() => import("./pages/ExchangeReturnPolicy.tsx"));
export const FAQs = lazyRoute(() => import("./pages/FAQs.tsx"));
export const CartCheckoutRedirect = lazyRoute(() => import("./pages/CartCheckoutRedirect.tsx"));
export const JewelleryCategory = NEW_LOOK ? CalmShop : lazyRoute(() => import("./pages/JewelleryCategory.tsx"));
export const Journal = lazyRoute(() => import("./pages/Journal.tsx"));
export const JournalArticle = lazyRoute(() => import("./pages/JournalArticle.tsx"));
export const Gifting = lazyRoute(() => import("./pages/Gifting.tsx"));
export const GoldenHourEdit = lazyRoute(() => import("./pages/GoldenHourEdit.tsx"));
// The Baguette Bracelet in its seven colours: the landing page its adverts link to.
export const BaguetteBracelet = lazyRoute(() => import("./pages/BaguetteBracelet.tsx"));
// The Bold Nocturne set (drops, bracelet, chain): the landing page its adverts link to.
export const BoldNocturneSet = lazyRoute(() => import("./pages/BoldNocturneSet.tsx"));
// The square and round bracelets in two groups of colours: the landing page their adverts link to.
export const SquareBracelet = lazyRoute(() => import("./pages/SquareBracelet.tsx"));
export const TrackOrder = lazyRoute(() => import("./pages/TrackOrder.tsx"));
export const InnerCircle = lazyRoute(() => import("./pages/InnerCircle.tsx"));
export const Auth = lazyRoute(() => import("./pages/Auth.tsx"));
export const Account = lazyRoute(() => import("./pages/Account.tsx"));
export const OAuthConsent = lazyRoute(() => import("./pages/OAuthConsent.tsx"));
export const AdminReels = lazyRoute(() => import("./pages/admin/Reels.tsx"));


const PAGES: Record<RouteKey, LazyRoute> = {
  Index, ProductDetail, MadeForYou, Jewellery, JewelleryCategory, JewelDetailNext,
  Journal, JournalArticle, Gifting, GoldenHourEdit, BaguetteBracelet, BoldNocturneSet, SquareBracelet, TrackOrder, InnerCircle, Auth, Account,
  ContactUs, PrivacyPolicy, TermsOfService, ExchangeReturnPolicy, FAQs,
};

/** Loads the code of the page at `pathname`; resolves at once for a URL with no page of its own. */
export const preloadRouteFor = (pathname: string): Promise<void> => {
  const key = routeKeyFor(pathname);
  /* A catalogue ad's /products/<handle> hops to the jewellery page once the
     piece is found; fetch that page's code alongside, so the hop does not
     land on a blank while it downloads. Not waited for. */
  if (key === "ProductDetail") JewelDetailNext.preload().catch(() => undefined);
  return key ? PAGES[key].preload() : Promise.resolve();
};
