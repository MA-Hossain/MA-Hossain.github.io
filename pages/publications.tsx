import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { GetStaticProps } from "next";
import Layout from "../components/Layout";
import SEO from "../components/SEO";
import { SITE_URL, PERSON } from "../lib/seo";

type Publication = {
  venue: string;
  title: string;
  authors?: string;
  journal: string;
  impactFactor?: string;
  // CORE ranking, the conference counterpart to a journal impact factor.
  rank?: string;
  // Set while a paper is accepted but not yet published.
  status?: string;
  year: string;
};

type Props = { publications: Publication[] };

export const getStaticProps: GetStaticProps<Props> = async () => {
  const filePath = path.join(process.cwd(), "content", "publications.md");
  const raw = fs.readFileSync(filePath, "utf-8");
  const { data } = matter(raw);
  return { props: { publications: data.publications as Publication[] } };
};

function VenueBadge({
  venue,
  impactFactor,
  rank,
}: {
  venue: string;
  impactFactor?: string;
  rank?: string;
}) {
  const markClass =
    "self-stretch text-center text-[11px] font-bold text-teal-800 dark:text-teal-200 bg-teal-100 dark:bg-teal-900 border border-teal-300 dark:border-teal-700 rounded px-1.5 py-0.5 leading-tight whitespace-nowrap";
  return (
    <div className="shrink-0 flex flex-col items-center gap-1">
      <span className="bg-teal-600 dark:bg-teal-500 text-white text-[11px] font-bold px-2 py-0.5 rounded-md tracking-wide">
        {venue}
      </span>
      {impactFactor && (
        <span
          className={markClass}
          title={`Journal impact factor: ${impactFactor}`}
        >
          IF {impactFactor}
        </span>
      )}
      {rank && (
        <span className={markClass} title={`Conference ranking: ${rank}`}>
          {rank}
        </span>
      )}
    </div>
  );
}

export default function Publications({ publications }: Props) {
  const years = [...new Set(publications.map((p) => p.year))].sort(
    (a, b) => Number(b) - Number(a)
  );

  const pubsDescription = `${publications.length} peer-reviewed publications by ${PERSON.name} in top-tier IEEE journals and conferences, covering ${PERSON.researchAreas.slice(0, 4).join(", ")}, and more.`;

  const pubsJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${SITE_URL}/publications#page`,
    url: `${SITE_URL}/publications`,
    name: `Notable Publications | ${PERSON.name}`,
    description: pubsDescription,
    author: {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: PERSON.name,
    },
    hasPart: publications.map((pub) => ({
      "@type": "ScholarlyArticle",
      name: pub.title,
      isPartOf: { "@type": "Periodical", name: pub.journal },
      // An accepted paper has no publication date yet, so state the status
      // rather than assert a date that has not happened.
      ...(pub.status
        ? { creativeWorkStatus: pub.status }
        : { datePublished: pub.year }),
      author: {
        "@type": "Person",
        name: PERSON.name,
      },
      publisher: { "@type": "Organization", name: pub.venue },
    })),
    breadcrumb: {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "Publications", item: `${SITE_URL}/publications` },
      ],
    },
  };

  return (
    <Layout>
      <SEO
        title="Notable Publications"
        description={pubsDescription}
        path="/publications"
        jsonLd={pubsJsonLd}
      />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-14 sm:py-18">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <p className="text-xs font-semibold text-teal-700 dark:text-teal-400 uppercase tracking-widest mb-1.5">Research Output</p>
            <h1 className="font-serif text-3xl sm:text-4xl font-medium text-stone-900 dark:text-stone-50">Notable Publications</h1>
          </div>
          <a
            href="https://scholar.google.com/citations?user=ZXQAEfQAAAAJ&hl=en"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm font-semibold text-white bg-teal-700 dark:bg-teal-600 hover:bg-teal-800 dark:hover:bg-teal-700 px-4 py-2.5 rounded-lg transition-colors shadow-sm shrink-0"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 24a7 7 0 1 1 0-14 7 7 0 0 1 0 14zm0-24L0 9.5l4.838 3.94A8 8 0 0 1 12 9a8 8 0 0 1 7.162 4.44L24 9.5z" />
            </svg>
            Google Scholar
          </a>
        </div>

        {/* Timeline */}
        <div className="space-y-12">
          {years.map((year) => (
            <div key={year} className="flex gap-6 md:gap-10">
              {/* Year marker */}
              <div className="hidden sm:flex flex-col items-end gap-2 pt-1 w-12 shrink-0">
                <span className="text-sm font-bold text-stone-900 dark:text-stone-100">{year}</span>
                <div className="w-px flex-1 bg-stone-200 dark:bg-stone-800 mx-auto"></div>
              </div>

              {/* Papers */}
              <div className="flex-1 space-y-3">
                <p className="sm:hidden text-xs font-bold text-stone-400 dark:text-stone-500 uppercase tracking-widest mb-3">{year}</p>
                {publications
                  .filter((p) => p.year === year)
                  .map((pub, i) => (
                    <div
                      key={i}
                      className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl p-4 hover:shadow-sm hover:border-stone-300 dark:hover:border-stone-700 transition-all"
                    >
                      <div className="flex flex-wrap items-start gap-2.5">
                        <VenueBadge venue={pub.venue} impactFactor={pub.impactFactor} rank={pub.rank} />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs sm:text-sm font-medium text-stone-800 dark:text-stone-100 leading-snug">
                            {pub.title}
                          </p>
                          {pub.authors && (
                            <p className="text-xs text-stone-500 dark:text-stone-400 mt-1 italic">{pub.authors}</p>
                          )}
                          <p className="text-sm text-stone-400 dark:text-stone-500 mt-0.5">{pub.journal}</p>
                          {pub.status && (
                            <p className="mt-2 inline-block text-[10px] font-semibold text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950 border border-teal-200 dark:border-teal-800 rounded-full px-2.5 py-0.5 tracking-wide uppercase">
                              {pub.status}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
}
