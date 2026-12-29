import { Link } from "react-router-dom";
import Paper from "@/components/calm/Paper";
import { whatsApp } from "@/components/calm/shop/asks";
import Frame from "@/components/calm/shop/Frame";
import { Read } from "@/components/calm/shop/Reads";
import PageSEO from "@/components/PageSEO";

/* Jewellery first: it is what most orders are. The rules are the ones that
   stood here before (a manufacturing fault, 7 days, WhatsApp, repair or
   replacement or store credit); only the examples were a clothes shop's. */
const sections = [
  {
    id: "jewellery",
    title: "Jewellery",
    content: (
      <>
        <p>If a piece reaches you with a manufacturing fault, such as a loose or missing stone, a clasp that does not close, a broken link or a flaw in the plating, tell us on WhatsApp <strong>within 7 days of delivery</strong>.</p>
        <p>Please send us:</p>
        <ul>
          <li>Your order number</li>
          <li>Photos of the fault</li>
          <li>A few words about what is wrong</li>
        </ul>
        <p>Once we have looked at it, we offer you one of these:</p>
        <ul>
          <li>A repair</li>
          <li>A replacement</li>
          <li>Store credit</li>
        </ul>
        <p>A refund to the way you paid may be considered case by case.</p>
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
          <li>A size or length that does not suit you. Our <Link to="/journal/ring-size-guide-india">ring size guide</Link> helps you choose</li>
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
      description="How returns work at Naira Flore: 7 days to tell us about a faulty piece of jewellery, what we offer you, and what we cannot take back."
      canonical="https://nairaflore.com/exchange-return-policy"
    />
    <Paper title="Exchange &amp; return policy" say="If a piece is faulty, tell us within 7 days of delivery.">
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
