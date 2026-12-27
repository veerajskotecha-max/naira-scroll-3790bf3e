import { PenLine, Scissors, Flower } from "lucide-react";

const pillars = [
  { icon: PenLine, title: "Personalised" },
  { icon: Scissors, title: "Handcrafted" },
  { icon: Flower, title: "Floral-inspired" },
];

/* Three words side by side, standing still. (They ran past as a moving band before.) */
const BrandEthos = () => (
  <section className="w-full py-8" style={{ backgroundColor: "hsl(30 25% 96%)" }}>
    <ul className="mx-auto grid max-w-[720px] grid-cols-3 gap-3 px-5">
      {pillars.map((pillar) => (
        <li key={pillar.title} className="flex flex-col items-center gap-2 text-center md:flex-row md:justify-center md:gap-3">
          <pillar.icon size={19} strokeWidth={1.2} style={{ color: "hsl(160 15% 45%)" }} className="flex-shrink-0" aria-hidden="true" />
          <span className="font-nf-label text-[13px] md:text-[15px]" style={{ color: "hsl(0 0% 25%)" }}>
            {pillar.title}
          </span>
        </li>
      ))}
    </ul>
  </section>
);

export default BrandEthos;
