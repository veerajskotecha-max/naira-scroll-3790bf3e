import Guides from "@/components/calm/Guides";
import Paper from "@/components/calm/Paper";
import Frame from "@/components/calm/shop/Frame";
import PageSEO, { breadcrumbLd } from "@/components/PageSEO";
import { allArticles as journal, SITE_URL } from "@/data/seoContent";

const Journal = () => (
  <Frame>
    <PageSEO
      title="The Journal, Jewellery Care, Sizing & Styling Guides"
      description="Practical guides from the Naira Flore atelier: ring sizing for India, caring for gold plated jewellery, zirconia versus diamond, and styling jewellery every day."
      canonical={`${SITE_URL}/journal`}
      jsonLd={[
        breadcrumbLd([
          { name: "Home", url: `${SITE_URL}/` },
          { name: "Journal", url: `${SITE_URL}/journal` },
        ]),
        {
          "@context": "https://schema.org",
          "@type": "Blog",
          name: "The Naira Flore Journal",
          url: `${SITE_URL}/journal`,
          blogPost: journal.map((a) => ({
            "@type": "BlogPosting",
            headline: a.title,
            datePublished: a.published,
            url: `${SITE_URL}/journal/${a.slug}`,
          })),
        },
      ]}
    />
    <Paper title="Guides from the atelier" say="Ring sizes, care and styling, written by the people who make the pieces.">
      <Guides of={journal} />
    </Paper>
  </Frame>
);

export default Journal;
