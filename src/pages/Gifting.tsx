import { Link } from "react-router-dom";
import { Pic } from "@/components/calm/bits";
import { whatsApp } from "@/components/calm/shop/asks";
import type { Book } from "@/components/calm/shop/catalogue";
import Some from "@/components/calm/shop/Some";
import type { Piece } from "@/components/calm/types";
import PageSEO, { breadcrumbLd } from "@/components/PageSEO";
import { SITE_URL } from "@/data/siteMeta";

const PRICES = [
  { say: "Under ₹1,000", to: "/jewellery?under=1000" },
  { say: "Under ₹1,500", to: "/jewellery?under=1500" },
  { say: "Under ₹2,500", to: "/jewellery?under=2500" },
];
const FOR = [
  { say: "For her", to: "/jewellery/collections/necklaces", src: "/assets/j/kind-necklaces-6157f47b.webp", alt: "Two fine gold chains with marquise stones, worn with a white shirt" },
  { say: "For the bride", to: "/jewellery/collections/earrings", src: "/assets/j/kind-earrings-f93c534e.webp", alt: "Gold link drops with a ring of small stones, worn" },
  { say: "For a first gift", to: "/jewellery/collections/bracelets", src: "/assets/j/kind-bracelets-651660d3.webp", alt: "A twisted gold cuff with a pearl at each end, worn" },
];
const PICKS = 6;
/* Easy to give: here now, and nothing one has to know of her first. */
const easy = (book: Book) => (p: Piece) => !p.out && !p.pre && book.kindOf(p.handle) !== "Rings" && !p.choice;

/** Gifting hub: a merchandised entry point rather than a new catalogue. */
const Gifting = () => (
  <Some>
    {({ book, tiles }) => (
      <>
        <PageSEO
          title="Jewellery Gifts for Her, Demi-Fine Gifting | Naira Flore"
          description="Gift demi-fine jewellery from Naira Flore: anti-tarnish 18K gold-finish rings, earrings, necklaces and bracelets, boxed and ready to give. Gifts under ₹1,500 and up."
          canonical={`${SITE_URL}/gifting`}
          jsonLd={[
            breadcrumbLd([
              { name: "Home", url: `${SITE_URL}/` },
              { name: "Gifting", url: `${SITE_URL}/gifting` },
            ]),
          ]}
        />
        <main className="ca-gift">
          <h1 className="ca-h">Gifting</h1>
          <p className="ca-small">Every piece arrives boxed, ready to give</p>
          <ul className="ca-gift__prices" aria-label="By budget">
            {PRICES.map(({ say, to }) => (
              <li key={to}>
                <Link to={to}>{say}</Link>
              </li>
            ))}
          </ul>
          <section className="ca-gates" aria-label="For whom">
            <h2 className="ca-sr">For whom</h2>
            <ul>
              {FOR.map(({ say, to, src, alt }) => (
                <li key={say}>
                  <Link to={to} aria-label={say}>
                    <Pic src={src} alt={alt} fetchPriority="high" />
                    <span className="ca-h">{say}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
          <section className="ca-best" aria-label="Easy pieces to gift">
            <h2 className="ca-h">Easy pieces to gift</h2>
            {tiles(book.best.filter(easy(book)).slice(0, PICKS))}
            <Link className="ca-buy ca-buy--line" to="/jewellery">
              Shop all
            </Link>
          </section>
          <section className="ca-gift__ask">
            <h2 className="ca-h">Not sure what to choose?</h2>
            <p className="ca-small">Tell us who it is for and your budget. We send you three options with photographs.</p>
            <a className="ca-buy ca-buy--line" href={whatsApp("Hi Naira Flore, I'm choosing a gift. Could you help me pick?")} target="_blank" rel="noopener noreferrer">
              Ask on WhatsApp
            </a>
          </section>
        </main>
      </>
    )}
  </Some>
);

export default Gifting;
