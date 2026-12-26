import { useEffect, useId, useRef, useSyncExternalStore } from "react";
import { addWorkingDays, formatDeliveryDate, getServiceability, isValidPincode } from "@/lib/serviceability";
import { calm } from "./film";

/*
  Her pincode, asked for on the page and in the bag, and typed once: whichever
  of the two she fills in, the other knows it too. It is kept only as long as
  the page is open.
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

/* `told`: the day already stands above it in large letters, so here it is only read out. */
const Pin = ({ told }: { told?: boolean }) => {
  const code = usePin();
  const id = useId();
  const wrong = code.length === 6 && !isValidPincode(code);
  const day = dayFor(code);
  /* The answer may lie under the edge of what it stands in. */
  const said = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const box = said.current!;
    if (code.length === 6 && box.parentElement!.contains(document.activeElement)) box.scrollIntoView({ block: "nearest", behavior: calm() ? "auto" : "smooth" });
  }, [code]);
  return (
    <div className="cl-pin">
      <div>
        <label htmlFor={id}>Your pincode</label>
        <input id={id} value={code} onChange={(e) => say(e.target.value)} inputMode="numeric" autoComplete="postal-code" placeholder="6 digits" aria-invalid={wrong || undefined} aria-describedby={`${id}-s`} />
      </div>
      <p ref={said} id={`${id}-s`} role="status">
        {code.length < 6
          ? ""
          : wrong
            ? "That is not a pincode in India."
            : day
              ? (
                <>
                  <span className={told ? "cl-sr" : undefined}>With you by {formatDeliveryDate(day.by)}. </span>
                  {day.cod ? "Cash on delivery is available." : "Pay online for this pincode; cash on delivery is not available."}
                </>
              )
              : "We check this pincode with your full address at checkout."}
      </p>
    </div>
  );
};

export default Pin;
