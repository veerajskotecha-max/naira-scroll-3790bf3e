import { useLayoutEffect } from "react";

/* The page and what stands over it both ask for it: it goes with the last of them. */
let asked = 0;
/** White, and in the shop's own colours, whatever opens over it. */
export const useWhite = () =>
  useLayoutEffect(() => {
    const { classList } = document.documentElement;
    asked += 1;
    classList.add("nf-next", "nf-calm");
    return () => {
      asked -= 1;
      if (!asked) classList.remove("nf-next", "nf-calm");
    };
  }, []);

export const toTop = () => window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
