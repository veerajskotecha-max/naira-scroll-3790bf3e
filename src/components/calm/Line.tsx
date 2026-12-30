import { PREPAID_RATE } from "@/lib/prepaid";
import { OFFER_WORDS } from "@/lib/theOffer";
import { percent } from "./sums";

/** What every order gets. The offer first, and short enough that all three stand side by side on the smallest phone. */
const SAYS = [OFFER_WORDS.name, `${percent(PREPAID_RATE)} off prepaid orders`, "Free shipping"];

/*
  One slim line right below the head of every page (the owner, 30 Dec 2026). All of it
  is in sight at once, so nobody waits for a line to come round: it stands to be
  read, and runs through now and then. It goes with the page as she reads on,
  the head stays. Read out once; on a computer, and for whoever asked for less
  movement, it only stands.
*/
const Line = () => (
  <aside className="ca-line" aria-label="With every order">
    <p className="ca-sr">{SAYS.join(". ")}.</p>
    <div aria-hidden="true">
      {[0, 1].map((turn) => (
        <ul key={turn}>
          {SAYS.map((say) => (
            <li key={say}>{say}</li>
          ))}
        </ul>
      ))}
    </div>
  </aside>
);

export default Line;
