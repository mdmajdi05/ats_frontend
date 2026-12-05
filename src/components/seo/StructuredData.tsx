import { SITE_FACTS, SITE_URL, absoluteUrl, type Faq } from '@/lib/geo-content';

/**
 * Server-rendered JSON-LD. Uses a plain <script> tag (not next/script) and
 * escapes "<" so data can never close the tag early.
 *
 * Self-contained on purpose: it does not depend on the internals of
 * components/seo/JsonLd.tsx. Once you have confirmed that file's API you can
 * fold these into it.
 */
export function StructuredData({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, '\\u003c'),
      }}
    />
  );
}

/** FAQPage markup. Pass the SAME array you render visibly with <FaqSection />. */
export function FaqJsonLd({ faqs }: { faqs: Faq[] }) {
  if (!faqs.length) return null;
  return (
    <StructuredData
      data={{
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: { '@type': 'Answer', text: faq.answer },
        })),
      }}
    />
  );
}

interface CollectionPageProps {
  name: string;
  description: string;
  path: string;
  /** What the page is about: a manufacturer, or a product category. */
  about?: { type: 'Brand' | 'Thing'; name: string };
  numberOfItems?: number;
}

/** CollectionPage markup that ties the listing to its subject entity and the site. */
export function CollectionPageJsonLd({
  name,
  description,
  path,
  about,
  numberOfItems,
}: CollectionPageProps) {
  const url = absoluteUrl(path);
  return (
    <StructuredData
      data={{
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        '@id': `${url}#page`,
        name,
        description,
        url,
        isPartOf: { '@type': 'WebSite', name: SITE_FACTS.name, url: SITE_URL },
        // Swap for { '@id': `${SITE_URL}/#organization` } if your layout already
        // emits an Organization node with that id.
        publisher: { '@type': 'Organization', name: SITE_FACTS.name, url: SITE_URL },
        ...(about ? { about: { '@type': about.type, name: about.name } } : {}),
        ...(numberOfItems !== undefined
          ? {
              mainEntity: {
                '@type': 'ItemList',
                numberOfItems,
              },
            }
          : {}),
      }}
    />
  );
}
