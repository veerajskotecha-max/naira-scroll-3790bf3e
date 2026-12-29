import { lazy, Suspense, useEffect, useState } from "react";
import { useCart } from "@/contexts/CartContext";

/*
  The bag, on every page of the shop. What it needs to know of all the pieces
  comes once the page has come to rest, or with the first tap on it.
*/
const FullBag = lazy(() => import("./FullBag"));
const REST = 2500;

const CalmBag = () => {
  const { isDrawerOpen } = useCart();
  const [there, setThere] = useState(false);
  useEffect(() => {
    if (there) return;
    if (isDrawerOpen) return setThere(true);
    const t = window.setTimeout(() => setThere(true), REST);
    return () => clearTimeout(t);
  }, [there, isDrawerOpen]);
  return there || isDrawerOpen ? (
    <Suspense fallback={null}>
      <FullBag />
    </Suspense>
  ) : null;
};

export default CalmBag;
