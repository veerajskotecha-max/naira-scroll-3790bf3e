import type { ReactNode } from "react";
import { useLocation } from "react-router-dom";
import type { CategoryLanding } from "@/data/seoContent";
import { Own, Sign } from "../bits";
import type { Asks } from "../types";

/** What there is to read under the pieces. It is folded away and needs no code to open, so it is there for whoever looks for it, and for search engines. */
export const Read = ({ title, say, id, open, deep, children }: {
  title: string;
  say?: string;
  /** Its own address on the page: whoever comes by it finds it open. */
  id?: string;
  open?: boolean;
  /** It stands under a heading of its own. */
  deep?: boolean;
  children: ReactNode;
}) => {
  const { hash } = useLocation();
  const Name = deep ? "h3" : "h2";
  return (
    <details className="ca-read" id={id} open={open || (!!id && hash === `#${id}`)}>
      <summary>
        <Name>
          {title}
          {say && <small>{say}</small>}
        </Name>
        <Sign />
      </summary>
      <div className="ca-fold__in">{children}</div>
    </details>
  );
};

export const GUIDES = [
  ["Ring size guide", "/journal/ring-size-guide-india"],
  ["Caring for gold plated jewellery", "/journal/how-to-care-for-gold-plated-jewellery"],
  ["Anti-tarnish, explained", "/journal/anti-tarnish-jewellery-guide"],
  ["American diamond or moissanite", "/journal/american-diamond-vs-cubic-zirconia-vs-moissanite"],
  ["Choosing a demi-fine brand", "/journal/best-demi-fine-jewellery-brands-india"],
  ["All of the journal", "/journal"],
] as const;

export const Links = ({ of, asks }: { of: readonly (readonly [say: string, to: string])[]; asks: Asks }) => (
  <ul className="ca-read__links">
    {of.map(([say, to]) => (
      <li key={to}>
        <Own asks={asks} to={to}>
          {say}
        </Own>
      </li>
    ))}
  </ul>
);

/** The words about a collection, the questions asked about it, the other collections, and the shop's guides. */
const Reads = ({ landing, faqs, others, asks }: { /** The collection this is; none, if it is the whole shop. */ landing?: CategoryLanding; faqs: { q: string; a: string }[]; others: CategoryLanding[]; asks: Asks }) => (
  <section className="ca-reads" aria-label="To read">
    {landing && (
      <Read title={landing.h1} say="What they are and how they are made">
        {[landing.lead, ...landing.intro].map((p) => (
          <p key={p}>{p}</p>
        ))}
        {landing.bullets.map((b) => (
          <div key={b.title}>
            <h3>{b.title}</h3>
            <p>{b.body}</p>
          </div>
        ))}
      </Read>
    )}
    {faqs.length > 0 && (
      <Read title={landing ? "Questions we get asked" : "Good to know"} say={landing ? undefined : "What demi-fine is, water, sizes"}>
        <dl>
          {faqs.map((f) => (
            <div key={f.q}>
              <dt>{f.q}</dt>
              <dd>{f.a}</dd>
            </div>
          ))}
        </dl>
      </Read>
    )}
    <Read title="Shop by collection">
      <Links asks={asks} of={others.map((c) => [c.crumb ?? c.category ?? c.h1, `/jewellery/collections/${c.slug}`] as const)} />
    </Read>
    <Read title="Guides" say="Sizes, care, and what the words mean">
      <Links asks={asks} of={GUIDES} />
    </Read>
  </section>
);

export default Reads;
