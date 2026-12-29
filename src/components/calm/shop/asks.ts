import { WHATSAPP_NUMBER } from "@/data/contact";
import type { Asks } from "../types";

/** Whom she can ask, and about what; `go`: to the shop's own pages. */
export const asksOf = (go: (to: string) => void, about?: string): Asks => ({
  href: whatsApp(about ? `Hello Naira Flore, I have a question about ${about}.` : "Hello Naira Flore, I have a question."),
  number: "+91 95615 57935",
  go,
});
/** WhatsApp, with these words ready to be sent. */
export const whatsApp = (say: string) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(say)}`;
