import { useState } from "react";
import Paper, { Field } from "@/components/calm/Paper";
import { whatsApp } from "@/components/calm/shop/asks";
import Frame from "@/components/calm/shop/Frame";
import PageSEO, { breadcrumbLd } from "@/components/PageSEO";
import { SITE_URL } from "@/data/siteMeta";
import { SHOPIFY_STORE_PERMANENT_DOMAIN } from "@/lib/shopify";

/** Shopify's customer sign-in: an emailed one-time code, then the shopper's orders. */
export const ORDER_LOOKUP_URL = `https://${SHOPIFY_STORE_PERMANENT_DOMAIN}/account/login`;

/**
 * Order tracking. Orders live in Shopify, and its customer account is the
 * only place a shopper can look one up without us: there is no public lookup
 * by order number and email, and Shiprocket's tracking page needs the AWB the
 * dispatch email already links. So the page offers what really works —
 * sign in to see your orders, or send us the order number on WhatsApp.
 *
 * It used to ask for an order number and email and then ignore both,
 * opening the same sign-in page even with the form empty.
 */
const TrackOrder = () => {
  const [orderNo, setOrderNo] = useState("");
  return (
    <Frame>
      <PageSEO
        title="Track Your Order | Naira Flore"
        description="Track a Naira Flore order. Sign in with the email you used at checkout to see its status, or message the atelier on WhatsApp for an update."
        canonical={`${SITE_URL}/track-order`}
        jsonLd={[
          breadcrumbLd([
            { name: "Home", url: `${SITE_URL}/` },
            { name: "Track Order", url: `${SITE_URL}/track-order` },
          ]),
        ]}
      />
      <Paper title="Track your order" say="The tracking link is in your dispatch email.">
        <a className="ca-buy" href={ORDER_LOOKUP_URL} target="_blank" rel="noopener noreferrer">
          Find my order
        </a>
        <p className="ca-paper__under">Sign in with the email you ordered with. We send you a one-time code; it opens in a new tab.</p>
        <section>
          <h2 className="ca-h">Or ask us</h2>
          <div className="ca-fields">
            {/* The one place the order number is used: it goes into the message. */}
            <Field label="Order number" value={orderNo} onChange={(e) => setOrderNo(e.target.value)} placeholder="#1024" autoComplete="off" enterKeyHint="done" />
            <a className="ca-buy ca-buy--line" href={whatsApp(`Hi Naira Flore, could you share the status of my order${orderNo ? ` ${orderNo}` : ""}?`)} target="_blank" rel="noopener noreferrer">
              Ask on WhatsApp
            </a>
          </div>
        </section>
      </Paper>
    </Frame>
  );
};

export default TrackOrder;
