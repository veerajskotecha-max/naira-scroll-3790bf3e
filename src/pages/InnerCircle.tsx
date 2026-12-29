import { Link } from "react-router-dom";
import Paper from "@/components/calm/Paper";
import { whatsApp } from "@/components/calm/shop/asks";
import Frame from "@/components/calm/shop/Frame";
import JoinInnerCircleForm from "@/components/members/JoinInnerCircleForm";
import PageSEO from "@/components/PageSEO";

/* The Inner Circle: a quiet holding page for the members' list.
   Live at /innercircle (and /inner-circle) so the link can be shared now. */
const InnerCircle = () => (
  <Frame>
    <PageSEO
      title="The Inner Circle | Naira Flore"
      description="Naira Flore's Inner Circle — early access to new jewellery, private previews and members-only pricing. Opening soon."
      canonical="https://nairaflore.com/innercircle"
    />
    <Paper title="The Inner Circle" say="Private previews, and early access to every new piece. Opening soon.">
      <JoinInnerCircleForm source="inner-circle" cta="Join the Inner Circle" />
      <p className="ca-paper__under">
        Or ask for an invitation{" "}
        <a href={whatsApp("Hi Naira Flore, I'd like to join the Inner Circle.")} target="_blank" rel="noopener noreferrer">
          on WhatsApp
        </a>
      </p>
      <section>
        <Link className="ca-buy ca-buy--line" to="/auth">
          Register or sign in
        </Link>
      </section>
    </Paper>
  </Frame>
);

export default InnerCircle;
