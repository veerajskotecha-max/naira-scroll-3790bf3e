import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { addWorkingDays, formatDeliveryDate, getServiceability, isValidPincode } from "@/lib/serviceability";
import { calm } from "./film";

/*
  Her pincode, typed once on the page; the bag then names the day as well. It
  is kept only as long as the page is open.
*/
let pin = "";
const listening = new Set<() => void>();
const listen = (on: () => void) => {
  listening.add(on);
  return () => void listening.delete(on);
};
const say = (next: string) => {
  pin = next.replace(/\D/g, "").slice(0, 6);
  listening.forEach((on) => on());
};
export const usePin = () => useSyncExternalStore(listen, () => pin, () => "");

/** When it would be with her, by the shop's own rules, or null while that is not known. */
export const dayFor = (code: string) => {
  const s = isValidPincode(code) ? getServiceability(code) : null;
  const by = s && addWorkingDays(new Date(), s.days);
  return by ? { by, cod: s!.cod === "available" } : null;
};

const Pin = () => {
  const code = usePin();
  const id = useId();
  const wrong = code.length === 6 && !isValidPincode(code);
  const day = dayFor(code);
  /* The answer may lie under the edge of what it stands in. */
  const said = useRef<HTMLParagraphElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const [asked, setAsked] = useState(false);
  useEffect(() => {
    const box = said.current!;
    if (code.length === 6 && box.parentElement!.contains(document.activeElement)) box.scrollIntoView({ block: "nearest", behavior: calm() ? "auto" : "smooth" });
  }, [code]);
  return (
    <div className="ca-pin">
      <div>
        <label htmlFor={id}>With you in 3{"\u2060"}–{"\u2060"}5 working days</label>
        <span>
          <input ref={field} id={id} value={code} onChange={(e) => (say(e.target.value), setAsked(false))} inputMode="numeric" autoComplete="postal-code" placeholder="Pincode" aria-invalid={wrong || undefined} aria-describedby={`${id}-s`} />
          {/* The answer comes by itself with the sixth digit; until then this says what is missing. */}
          <button type="button" onClick={() => (code.length < 6 && (setAsked(true), field.current!.focus({ preventScroll: true })), undefined)}>
            Check
          </button>
        </span>
      </div>
      <p ref={said} id={`${id}-s`} role="status">
        {code.length < 6
          ? asked
            ? "Type the 6 digits of your pincode."
            : ""
          : wrong
            ? "That is not a pincode in India."
            : day
              ? `With you by ${formatDeliveryDate(day.by)}. ${day.cod ? "Cash on delivery is available." : "Pay online for this pincode; cash on delivery is not available."}`
              : "We check this pincode with your full address at checkout."}
      </p>
    </div>
  );
};

export default Pin;
