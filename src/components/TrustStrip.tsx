import { Truck, Hand, MessageCircle, Sparkles, ShieldCheck, Scissors } from "lucide-react";

const items = [
  { icon: Truck, label: "Pan India Shipping" },
  { icon: Hand, label: "Authentic Karigar Handwork" },
  { icon: MessageCircle, label: "Free Design Consultation" },
  { icon: Sparkles, label: "Premium Quality Fabrics" },
  { icon: ShieldCheck, label: "Secure Payments" },
  { icon: Scissors, label: "2,500+ Custom Pieces Made" },
];

/* What she can count on, standing still so that it can be read: two by three
   on a phone, one row on a laptop. (It ran past as a moving band before.) */
const TrustStrip = () => (
  <section className="w-full py-6 md:py-7" style={{ backgroundColor: "hsl(30 25% 96%)" }}>
    <ul className="mx-auto grid max-w-[1240px] grid-cols-2 gap-x-4 gap-y-4 px-5 md:grid-cols-3 md:gap-y-5 xl:grid-cols-6">
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-2.5 xl:justify-center">
          <item.icon size={17} strokeWidth={1.3} style={{ color: "hsl(20 30% 45%)" }} className="flex-shrink-0" aria-hidden="true" />
          <span className="font-nf-label text-[13px] leading-[1.35] md:text-[14px]" style={{ color: "hsl(0 0% 30%)" }}>
            {item.label}
          </span>
        </li>
      ))}
    </ul>
  </section>
);

export default TrustStrip;
