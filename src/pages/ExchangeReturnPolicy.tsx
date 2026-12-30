import { Link } from "react-router-dom";
import Paper from "@/components/calm/Paper";
import { whatsApp } from "@/components/calm/shop/asks";
import Frame from "@/components/calm/shop/Frame";
import { Read } from "@/components/calm/shop/Reads";
import PageSEO from "@/components/PageSEO";

/* Jewellery first: it is what most orders are. The rules: a manufacturing
   fault or a wrong size (the owner, 29 Dec 2026: "Wrong sizes too"), 7 days,
   WhatsApp, and a repair, a replacement, store credit or a refund (the owner,
   30 Dec 2026: "Refund is also there"). */
const sections = [
  {
    id: "jewellery",
    title: "Jewellery",
    content: (
      <>
        <p>If a piece is faulty or its size is wrong, tell us on WhatsApp <strong>within 7 days of delivery</strong>.</p>
        <p>A fault is a loose or missing stone, a clasp that does not close, a broken link or a flaw in the plating.</p>
        <p>Please send us:</p>
        <ul>
          <li>Your order number</li>
          <li>Photos of the fault, or the size you need</li>
          <li>A few words about what is wrong</li>
        </ul>
        <p>Once we have looked at it, we offer you one of these:</p>
        <ul>
          <li>A repair</li>
          <li>A replacement, in the right size if the size was wrong</li>
          <li>Store credit</li>
          <li>A refund</li>
        </ul>
        <p>Between two sizes? Our <Link to="/journal/ring-size-guide-india">ring size guide</Link> helps you choose.</p>
      </>
    ),
  },
  {
    id: "not-eligible",
    title: "What we cannot take back",
    content: (
      <>
        <p>Pieces that have been:</p>
        <ul>
          <li>Worn, altered or, for clothes, washed</li>
          <li>Damaged after they reached you</li>
        </ul>
        <p>Reasons that are not a fault:</p>
        <ul>
          <li>A colour that looks slightly different on your screen</li>
          <li>Small irregularities that belong to work done by hand</li>
        </ul>
      </>
    ),
  },
  {
    id: "outfits",
    title: "Outfits",
    content: (
      <>
        <p>An outfit made to your measurements is <strong>non-returnable and non-exchangeable</strong>: it is cut for you alone, so we cannot take it back, exchange it or refund it.</p>
        <p>A ready-made outfit with a fault, such as damaged embroidery, incorrect stitching, a flaw in the fabric or a stain, is treated the same way as jewellery: tell us within 7 days of delivery.</p>
      </>
    ),
  },
];

const ExchangeReturnPolicy = () => (
  <Frame>
    <PageSEO
      title="Exchange & Return Policy"
      description="How exchanges and returns work at Naira Flore: 7 days to tell us about a faulty piece or a wrong size, what we offer you, and what we cannot take back."
      canonical="https://nairaflore.com/exchange-return-policy"
    />
    <Paper title="Exchange &amp; return policy" say="Easy 7 day exchange and returns, if a piece is faulty or its size is wrong.">
      <div className="ca-reads">
        {sections.map((s, i) => (
          <Read key={s.title} title={s.title} id={s.id} open={!i}>
            {s.content}
          </Read>
        ))}
      </div>
      <a className="ca-buy ca-buy--line" href={whatsApp("Hello Naira Flore, I have a question about a return.")} target="_blank" rel="noopener noreferrer">
        Ask on WhatsApp
      </a>
    </Paper>
  </Frame>
);

export default ExchangeReturnPolicy;
