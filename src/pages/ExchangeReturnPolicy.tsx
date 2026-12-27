import PageSEO from "@/components/PageSEO";
import { Link } from "react-router-dom";
import Footer from "@/components/Footer";

const strong = "font-medium text-[#1A1614]";

/* Jewellery first: it is what most orders are. The rules are the ones that
   stood here before (a manufacturing fault, 7 days, WhatsApp, repair or
   replacement or store credit); only the examples were a clothes shop's. */
const sections = [
  {
    id: "jewellery",
    title: "Jewellery",
    content: (
      <>
        <p>If a piece reaches you with a manufacturing fault, such as a loose or missing stone, a clasp that does not close, a broken link or a flaw in the plating, tell us on WhatsApp <strong className={strong}>within 7 days of delivery</strong>.</p>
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
    title: "What We Cannot Take Back",
    content: (
      <>
        <p>Pieces that have been:</p>
        <ul>
          <li>Worn, altered or, for clothes, washed</li>
          <li>Damaged after they reached you</li>
        </ul>
        <p>Reasons that are not a fault:</p>
        <ul>
          <li>A size or length that does not suit you. Our <Link to="/journal/ring-size-guide-india" className="underline underline-offset-4">ring size guide</Link> helps you choose</li>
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
        <p>An outfit made to your measurements is <strong className={strong}>non-returnable and non-exchangeable</strong>: it is cut for you alone, so we cannot take it back, exchange it or refund it.</p>
        <p>A ready-made outfit with a fault, such as damaged embroidery, incorrect stitching, a flaw in the fabric or a stain, is treated the same way as jewellery: tell us within 7 days of delivery.</p>
      </>
    ),
  },
];

const ExchangeReturnPolicy = () => {
  return (
    <>
      <PageSEO
        title="Exchange & Return Policy"
        description="How returns work at Naira Flore: 7 days to tell us about a faulty piece of jewellery, what we offer you, and what we cannot take back."
        canonical="https://nairaflore.com/exchange-return-policy"
      />
      {/* Hero header */}
      <section
        className="w-full flex flex-col items-center justify-center text-center"
        style={{
          paddingTop: "clamp(156px, 15vw, 210px)",
          paddingBottom: "clamp(48px, 6vw, 80px)",
          backgroundColor: "#F4F1ED",
        }}
      >
        <h1
          className="font-cormorant font-semibold tracking-[0.04em]"
          style={{ fontSize: "clamp(32px, 4vw, 48px)", color: "hsl(0 0% 12%)" }}
        >
          Exchange &amp; Return Policy
        </h1>
        <p
          className="font-nf-label mt-4 max-w-[520px] mx-auto px-6 leading-relaxed"
          style={{ fontSize: "clamp(15px, 1.4vw, 17px)", color: "hsl(0 0% 40%)" }}
        >
          If a piece is faulty, tell us within 7 days of delivery.
        </p>
      </section>

      {/* Anchor navigation */}
      <nav
        className="w-full flex flex-wrap justify-center gap-x-4 md:gap-x-10 py-2 px-4"
        style={{ borderBottom: "1px solid hsl(0 0% 88%)" }}
      >
        {sections.map((s) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            className="inline-flex min-h-[44px] items-center font-nf-label text-[13px] md:text-[14px] tracking-[0.04em] transition-colors duration-200"
            style={{ color: "hsl(0 0% 40%)" }}
            onMouseEnter={(e) => (e.currentTarget.style.color = "hsl(0 0% 12%)")}
            onMouseLeave={(e) => (e.currentTarget.style.color = "hsl(0 0% 40%)")}
          >
            {s.title}
          </a>
        ))}
      </nav>

      {/* Content */}
      <section
        className="w-full"
        style={{
          paddingTop: "clamp(48px, 6vw, 80px)",
          paddingBottom: "clamp(40px, 5vw, 60px)",
        }}
      >
        <div className="max-w-[760px] mx-auto px-6">
          {sections.map((section, i) => (
            <div
              key={section.id}
              id={section.id}
              className="scroll-mt-24"
              style={{
                paddingBottom: i < sections.length - 1 ? "clamp(32px, 4vw, 48px)" : 0,
                marginBottom: i < sections.length - 1 ? "clamp(32px, 4vw, 48px)" : 0,
                borderBottom: i < sections.length - 1 ? "1px solid hsl(0 0% 88%)" : "none",
              }}
            >
              <h2
                className="font-cormorant font-semibold tracking-[0.02em]"
                style={{ fontSize: "clamp(20px, 2.2vw, 26px)", color: "hsl(0 0% 12%)", marginBottom: "16px" }}
              >
                {section.title}
              </h2>
              <div
                className="font-nf-label leading-[1.8] space-y-4 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-1.5 [&_li]:leading-[1.7]"
                style={{ fontSize: "clamp(14px, 1.2vw, 16px)", color: "hsl(0 0% 30%)" }}
              >
                {section.content}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Need Help CTA */}
      <section
        className="w-full flex flex-col items-center text-center"
        style={{
          paddingTop: "clamp(32px, 4vw, 56px)",
          paddingBottom: "clamp(48px, 6vw, 80px)",
        }}
      >
        <div
          className="w-full max-w-[760px] mx-auto px-6 pt-8"
          style={{ borderTop: "1px solid hsl(0 0% 88%)" }}
        >
          <h2
            className="font-cormorant font-semibold tracking-[0.02em]"
            style={{ fontSize: "clamp(20px, 2.2vw, 26px)", color: "hsl(0 0% 12%)", marginBottom: "12px" }}
          >
            Need Help?
          </h2>
          <p
            className="font-nf-label leading-relaxed mb-6"
            style={{ fontSize: "clamp(14px, 1.2vw, 16px)", color: "hsl(0 0% 40%)" }}
          >
            Ask us anything about a return on WhatsApp.
          </p>
          <a
            href="https://wa.me/919561557935"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-8 py-3 font-nf-label text-[13px] font-medium uppercase tracking-[0.12em] transition-colors duration-200"
            style={{
              backgroundColor: "hsl(0 0% 12%)",
              color: "hsl(0 0% 100%)",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "hsl(0 0% 20%)")}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "hsl(0 0% 12%)")}
          >
            Contact on WhatsApp
          </a>
        </div>
      </section>

      <Footer />
    </>
  );
};

export default ExchangeReturnPolicy;
