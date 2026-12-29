import Paper from "@/components/calm/Paper";
import { whatsApp } from "@/components/calm/shop/asks";
import Frame from "@/components/calm/shop/Frame";
import { Read } from "@/components/calm/shop/Reads";
import PageSEO, { faqLd } from "@/components/PageSEO";
import { faqSections } from "@/data/faqs";

const FAQs = () => (
  <Frame>
    <PageSEO
      title="FAQs, Made-to-Measure Pieces, Sizing, Shipping & Returns"
      description="Answers on made-to-measure piece timelines, sizing and measurements, jewellery care, shipping across India and worldwide, and the Naira Flore exchange policy."
      canonical="https://nairaflore.com/faqs"
      jsonLd={faqLd(faqSections.flatMap((s) => s.items))}
    />
    <Paper title="Frequently asked questions" say="Everything you need to know before placing your order">
      {faqSections.map((s) => (
        <section key={s.id} id={s.id}>
          <h2 className="ca-h">{s.title}</h2>
          <div className="ca-reads">
            {s.items.map((i) => (
              <Read key={i.q} title={i.q} deep>
                <p>{i.a}</p>
              </Read>
            ))}
          </div>
        </section>
      ))}
      <section>
        <h2 className="ca-h">Need help?</h2>
        <a className="ca-buy ca-buy--line" href={whatsApp("Hello Naira Flore, I have a question.")} target="_blank" rel="noopener noreferrer">
          Ask on WhatsApp
        </a>
      </section>
    </Paper>
  </Frame>
);

export default FAQs;
