import { useState, type ChangeEvent, type FormEvent } from "react";
import { Link } from "react-router-dom";
import Paper, { Field, Lines } from "@/components/calm/Paper";
import { whatsApp } from "@/components/calm/shop/asks";
import Frame from "@/components/calm/shop/Frame";
import { Read } from "@/components/calm/shop/Reads";
import PageSEO from "@/components/PageSEO";
import { EMAIL, INSTAGRAM, WHATSAPP_NUMBER } from "@/data/contact";

/* LocalBusiness schema — every value below is visible on this page (the
   lines below), so the markup and the page agree. */
const contactLocalBusinessLd = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  name: "Naira Flore",
  legalName: "Naira managed by Vandana Sanjay Kotecha",
  url: "https://nairaflore.com/contact",
  image: "https://nairaflore.com/logo.png",
  telephone: "+91-9561557935",
  email: "shopatnaira@gmail.com",
  address: {
    "@type": "PostalAddress",
    streetAddress: "C-5, Nayantara Estate, Sambhaji Chowk",
    addressLocality: "Nashik",
    addressRegion: "Maharashtra",
    postalCode: "422002",
    addressCountry: "IN",
  },
  openingHoursSpecification: {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    opens: "10:00",
    closes: "19:00",
  },
  sameAs: [INSTAGRAM],
};

const EMPTY = { name: "", email: "", phone: "", subject: "", message: "" };

const ContactUs = () => {
  const [form, setForm] = useState(EMPTY);
  const [submitted, setSubmitted] = useState(false);
  const on = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    // Route the enquiry to the atelier's WhatsApp line with the form
    // contents prefilled, so every message actually reaches the team.
    const lines = [
      `Hi Naira Flore, I'm ${form.name.trim() || "a visitor"} and I'd like to get in touch.`,
      form.subject.trim() && `Subject: ${form.subject.trim()}`,
      form.message.trim() && `Message: ${form.message.trim()}`,
      form.email.trim() && `Email: ${form.email.trim()}`,
      form.phone.trim() && `Phone: ${form.phone.trim()}`,
    ].filter(Boolean);
    window.open(whatsApp(lines.join("\n")), "_blank", "noopener,noreferrer");
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 6000);
    setForm(EMPTY);
  };

  return (
    <Frame>
      <PageSEO
        title="Contact Naira Flore | Nashik Atelier & WhatsApp Support"
        description="Talk to the Naira Flore atelier in Nashik about made-to-measure pieces, sizing, jewellery pre-orders or an existing order. WhatsApp +91 95615 57935."
        canonical="https://nairaflore.com/contact"
        jsonLd={contactLocalBusinessLd}
      />
      <Paper title="Contact" say="WhatsApp is the quickest way to reach us.">
        <a className="ca-buy" href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noopener noreferrer">
          Chat on WhatsApp
        </a>
        <section>
          <dl className="ca-facts">
            <div>
              <dt>Phone</dt>
              <dd>
                <a href={`tel:+${WHATSAPP_NUMBER}`}>+91 95615 57935</a>
                <small>Monday to Saturday, 10 am to 7 pm</small>
              </dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>
                <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
                <small>We reply within 24 to 48 hours</small>
              </dd>
            </div>
            <div>
              <dt>Address</dt>
              <dd>
                Naira (Managed by Vandana Sanjay Kotecha), C-5, Nayantara Estate, Sambhaji Chowk, Nashik, Maharashtra 422002
              </dd>
            </div>
          </dl>
          <div className="ca-reads" style={{ borderTop: 0 }}>
            <Read title="Write a message">
              <form className="ca-fields" onSubmit={submit}>
                <Field label="Full name" name="name" value={form.name} onChange={on} autoComplete="name" required />
                <Field label="Email address" name="email" type="email" value={form.email} onChange={on} autoComplete="email" required />
                <Field label="Phone number, if you like" name="phone" type="tel" value={form.phone} onChange={on} autoComplete="tel" />
                <Field label="Subject" name="subject" value={form.subject} onChange={on} required />
                <Lines label="Message" name="message" value={form.message} onChange={on} required />
                <button type="submit" className="ca-buy ca-buy--line">
                  Send on WhatsApp
                </button>
                <p className="ca-tells" role="status">
                  {submitted && "Thank you. WhatsApp is opening with your message, just press send there."}
                </p>
              </form>
            </Read>
          </div>
          <p className="ca-paper__under">
            Often asked: <Link to="/faqs">FAQs</Link>
          </p>
        </section>
      </Paper>
    </Frame>
  );
};

export default ContactUs;
