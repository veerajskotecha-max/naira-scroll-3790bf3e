import { Link } from "react-router-dom";
import Paper from "@/components/calm/Paper";
import Frame from "@/components/calm/shop/Frame";
import PageSEO from "@/components/PageSEO";

/* Coming Soon: the catch-all page.
   Replaces the old hard 404: any unknown or retired URL now lands on a
   quiet brand page that reads as "in the making" rather than "broken",
   with clear routes back into the collection. Kept noindex so search
   engines never index a placeholder. */
const ComingSoon = () => (
  <Frame>
    <PageSEO title="Coming Soon" description="This page is on its way. Explore the live Naira Flore collection in the meantime." noindex />
    <Paper title="Coming soon" say="This page is being finished in the atelier. The full collection is in the shop.">
      <Link className="ca-buy" to="/jewellery">
        Shop all
      </Link>
      <p className="ca-paper__under">
        <Link to="/">Back to home</Link>
      </p>
    </Paper>
  </Frame>
);

export default ComingSoon;
