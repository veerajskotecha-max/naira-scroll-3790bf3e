import { Link, Navigate, useParams } from "react-router-dom";
import Guides from "@/components/calm/Guides";
import Paper from "@/components/calm/Paper";
import Frame from "@/components/calm/shop/Frame";
import { Read } from "@/components/calm/shop/Reads";
import PageSEO, { breadcrumbLd, faqLd } from "@/components/PageSEO";
import { allArticles as journal, articleBySlug, SITE_URL } from "@/data/seoContent";

const JournalArticle = () => {
  const { slug } = useParams();
  const article = articleBySlug(slug);
  if (!article) return <Navigate to="/journal" replace />;

  const url = `${SITE_URL}/journal/${article.slug}`;
  const more = journal.filter((a) => a.slug !== article.slug).slice(0, 3);

  return (
    <Frame>
      <PageSEO
        title={article.metaTitle}
        description={article.metaDescription}
        canonical={url}
        type="article"
        jsonLd={[
          breadcrumbLd([
            { name: "Home", url: `${SITE_URL}/` },
            { name: "Journal", url: `${SITE_URL}/journal` },
            { name: article.title, url },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "Article",
            headline: article.title,
            description: article.metaDescription,
            datePublished: article.published,
            dateModified: article.published,
            mainEntityOfPage: url,
            // Google treats image as required for Article rich results and none
            // of these articles carried one. Falls back to the brand photograph
            // until an article sets its own coverImage.
            image: [article.coverImage ?? `${SITE_URL}/og-image.jpg`],
            author: article.author
              ? {
                  "@type": "Person",
                  name: article.author.name,
                  ...(article.author.credential ? { jobTitle: article.author.credential } : {}),
                }
              : { "@type": "Organization", name: "Naira Flore" },
            publisher: {
              "@type": "Organization",
              name: "Naira Flore",
              url: SITE_URL,
              logo: { "@type": "ImageObject", url: `${SITE_URL}/logo.png` },
            },
          },
          ...(article.faqs ? [faqLd(article.faqs)] : []),
        ]}
      />
      <Paper title={article.title} say={`${new Date(article.published).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })} · ${article.readTime}`}>
        <article className="ca-text">
          <p>{article.intro}</p>
          {article.sections.map((s) => [<h2 key={s.h}>{s.h}</h2>, ...s.p.map((p) => <p key={p}>{p}</p>)])}
        </article>
        {article.faqs && (
          <section>
            <h2 className="ca-h">Frequently asked</h2>
            <div className="ca-reads">
              {article.faqs.map((f) => (
                <Read key={f.q} title={f.q} deep>
                  <p>{f.a}</p>
                </Read>
              ))}
            </div>
          </section>
        )}
        <section>
          <Link className="ca-buy" to="/jewellery">
            Shop all
          </Link>
          <Link className="ca-buy ca-buy--line" to="/jewellery/collections/rings">
            Shop rings
          </Link>
        </section>
        <section aria-label="More guides">
          <h2 className="ca-h">More guides</h2>
          <Guides of={more} />
        </section>
      </Paper>
    </Frame>
  );
};

export default JournalArticle;
