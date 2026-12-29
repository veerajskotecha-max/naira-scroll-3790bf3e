import { Link } from "react-router-dom";
import { Pic } from "@/components/calm/bits";
import { whatsApp } from "@/components/calm/shop/asks";
import Frame from "@/components/calm/shop/Frame";
import { Read } from "@/components/calm/shop/Reads";
import PageSEO from "@/components/PageSEO";
import { faqSections } from "@/data/faqs";
import { INSTAGRAM } from "@/data/contact";
import look1 from "@/assets/exhibition/look-1.webp";
import look2 from "@/assets/exhibition/look-2-clean.webp";
import look3 from "@/assets/exhibition/look-3.webp";
import look4 from "@/assets/exhibition/look-4.webp";
import look5 from "@/assets/exhibition/look-5-clean.webp";
import look6 from "@/assets/exhibition/look-6-clean.webp";
import look7 from "@/assets/exhibition/look-7.webp";
import blue from "@/assets/exhibition/close-blue.webp";
import black from "@/assets/exhibition/close-black.webp";
import skirt from "@/assets/exhibition/close-skirt.webp";
import silver from "@/assets/exhibition/close-silver.webp";

/* The outfits, cut out, as they hang side by side: how wide each is when all are as high as one another. */
const LOOKS = [
  { src: look4, wide: 561, say: "A lehenga in yellow and coral with a coral dupatta" },
  { src: look5, wide: 426, say: "A black gown with a beaded bodice" },
  { src: look3, wide: 405, say: "A peach lehenga with an embroidered hem" },
  { src: look6, wide: 442, say: "An orange outfit with fine embroidery and a cape" },
  { src: look1, wide: 326, say: "A draped rose saree gown" },
  { src: look2, wide: 275, say: "A purple draped skirt with an embroidered jacket" },
  { src: look7, wide: 264, say: "A printed kurta set in pink and orange" },
];
const CLOSE = [
  { src: silver, say: "Silver hand embroidery on a navy skirt" },
  { src: black, say: "Black beadwork on a sheer bodice" },
  { src: skirt, say: "A lehenga skirt in printed and embroidered panels" },
  { src: blue, say: "White embroidery on a navy lehenga" },
];
const STEPS = [
  ["Send us your dream outfit", "A photo, a sketch or just an idea, on WhatsApp."],
  ["Explore design options", "Designs, colours and fabrics, tailored to your idea."],
  ["Consultation call", "Measurements, finishing and the final choices."],
  ["Delivered to you", "Handcrafted, checked, and brought to your doorstep."],
];
/* What is asked about an outfit made to measure. */
const ASKED = [...faqSections[0].items, ...faqSections.flatMap((s) => s.items).filter((i) => /made-to-measure pieces returnable/.test(i.q))];
const START = whatsApp("Hi Naira Flore, I would like to design a custom outfit.");

const MadeForYou = () => (
  <Frame>
    <PageSEO
      title="Custom Made-to-Measure Outfits | Design Your Own"
      description="Design a made-to-measure Indo-Western outfit with the Naira Flore atelier: share a reference, approve a sketch, and we hand-craft it to your measurements."
      canonical="https://nairaflore.com/customize"
    />
    <main className="ca-custom">
      {/* The pieces of the first screen are a rail: more of them come from the side. */}
      <ul className="ca-custom__rail" tabIndex={0} aria-label="Outfits we have made">
        {LOOKS.map(({ src, wide, say }, i) => (
          <li key={src} style={{ aspectRatio: `${wide} / 800` }}>
            <Pic src={src} alt={say} width={wide} height={800} fetchPriority={i ? undefined : "high"} loading={i > 2 ? "lazy" : undefined} />
          </li>
        ))}
      </ul>
      <div className="ca-custom__say">
        <h1 className="ca-h">Design your dream outfit</h1>
        <p className="ca-small">Stitched by hand, to your measurements. Over 2,500 made.</p>
        <a className="ca-buy" href={START} target="_blank" rel="noopener noreferrer">
          Start on WhatsApp
        </a>
      </div>

      <section id="custom-journey" aria-labelledby="custom-how">
        <h2 className="ca-h" id="custom-how">
          How it works
        </h2>
        <ol className="ca-steps">
          {STEPS.map(([say, how]) => (
            <li key={say}>
              <b>{say}</b>
              <small>{how}</small>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="custom-close">
        <h2 className="ca-h" id="custom-close">
          Where ideas become outfits
        </h2>
        <ul className="ca-custom__close">
          {CLOSE.map(({ src, say }) => (
            <li key={src}>
              <Pic src={src} alt={say} loading="lazy" />
            </li>
          ))}
        </ul>
        <p className="ca-paper__under">
          <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer">
            More on Instagram
          </a>
        </p>
      </section>

      <section className="ca-custom__asked" aria-labelledby="custom-asked">
        <h2 className="ca-h" id="custom-asked">
          Good to know
        </h2>
        <div className="ca-reads">
          {ASKED.map((i) => (
            <Read key={i.q} title={i.q} deep>
              <p>{i.a}</p>
            </Read>
          ))}
        </div>
        <a className="ca-buy" href={START} target="_blank" rel="noopener noreferrer">
          Start on WhatsApp
        </a>
        <p className="ca-paper__under">
          <Link to="/faqs">More questions</Link>
        </p>
      </section>
    </main>
  </Frame>
);

export default MadeForYou;
