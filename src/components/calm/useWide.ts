import { useSyncExternalStore } from "react";

const WIDE = "(min-width: 900px)";
const listen = (on: () => void) => {
  const m = matchMedia(WIDE);
  m.addEventListener("change", on);
  return () => m.removeEventListener("change", on);
};
/** There is room for two columns: a computer, or a tablet held sideways. The same width as in calm.css. */
export const useWide = () => useSyncExternalStore(listen, () => matchMedia(WIDE).matches, () => false);
