import { Link } from "react-router-dom";
import type { JournalArticle } from "@/data/seoContent";

/** The shop's guides, one under the other. */
const Guides = ({ of }: { of: JournalArticle[] }) => (
  <ul className="ca-guides">
    {of.map((a) => (
      <li key={a.slug}>
        <Link to={`/journal/${a.slug}`}>
          {a.title}
          <small>{a.readTime}</small>
        </Link>
      </li>
    ))}
  </ul>
);
export default Guides;
