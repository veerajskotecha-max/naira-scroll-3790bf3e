import { SAVED_SHOP_ID, savedShopJson, type SavedShop } from "@/lib/savedShop";

/*
  What a shop page was built with, written into its saved copy for the app to
  open on (lib/savedShop). Written only while the page is being saved
  (scripts/prerender.ts drives a browser that says so): a shopper's own
  browser has no use for it.
*/
const saving = () => typeof navigator !== "undefined" && Boolean(navigator.webdriver);

const SavedShopData = ({ shop }: { shop: () => SavedShop | null }) => {
  const said = saving() ? shop() : null;
  return said ? <script type="application/json" id={SAVED_SHOP_ID} dangerouslySetInnerHTML={{ __html: savedShopJson(said) }} /> : null;
};

export default SavedShopData;
