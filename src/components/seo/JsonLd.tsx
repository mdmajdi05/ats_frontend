import { SITE_URL, SITE_NAME, SITE_DESC, SITE_EMAIL, SITE_PHONE_TEL, SITE_ADDRESS, SITE_SOCIAL } from '@/lib/constants';

const siteUrl = SITE_URL;

const hasPhone = Boolean(SITE_PHONE_TEL);

const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: SITE_NAME,
  url: siteUrl,
  logo: `${siteUrl}/logo.png`,
  description: SITE_DESC,
  email: SITE_EMAIL,
  ...(hasPhone ? { telephone: SITE_PHONE_TEL } : {}),
  address: {
    '@type': 'PostalAddress',
    streetAddress: SITE_ADDRESS.street,
    addressLocality: SITE_ADDRESS.city,
    addressRegion: SITE_ADDRESS.state,
    postalCode: SITE_ADDRESS.zip,
    addressCountry: SITE_ADDRESS.country,
  },
  contactPoint: {
    '@type': 'ContactPoint',
    ...(hasPhone ? { telephone: SITE_PHONE_TEL } : {}),
    contactType: 'sales',
  },
  knowsAbout: [
    'Gas turbine spare parts',
    'Aerospace components',
    'NSN parts',
    'CAGE code',
    'Turbine blades & nozzles',
    'Combustion systems',
    'Speedtronic controls',
    'MRO supplies',
  ],
  sameAs: [SITE_SOCIAL.linkedin, SITE_SOCIAL.twitter],
};

const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: SITE_NAME,
  url: siteUrl,
  description: SITE_DESC,
  potentialAction: {
    '@type': 'SearchAction',
    target: {
      '@type': 'EntryPoint',
      urlTemplate: `${siteUrl}/products?search={search_term_string}`,
    },
    'query-input': 'required name=search_term_string',
  },
};

const FAQ_SCHEMA = [
  {
    '@type': 'Question',
    name: 'What paperwork comes with your parts?',
    acceptedAnswer: {
      '@type': 'Answer',
      text: 'Documentation varies by part and sourcing option. State the records or certificates you require, and confirm what is available for the specific part before ordering.',
    },
  },
  {
    '@type': 'Question',
    name: 'How fast can you get me a quote?',
    acceptedAnswer: {
      '@type': 'Answer',
      text: 'Response and sourcing timelines depend on the requirement. Include the part number, equipment model, quantity, and needed-by date in your request.',
    },
  },
  {
    '@type': 'Question',
    name: 'Do you ship outside the US?',
    acceptedAnswer: {
      '@type': 'Answer',
      text: 'Provide your destination with the RFQ so shipping options and any applicable export requirements can be reviewed.',
    },
  },
  {
    '@type': 'Question',
    name: 'What is a CAGE code and why does it matter?',
    acceptedAnswer: {
      '@type': 'Answer',
      text: 'A CAGE code identifies an organization in government and defense procurement. It is not, by itself, proof that a supplier manufactured or is authorized to sell a part.',
    },
  },
  {
    '@type': 'Question',
    name: 'How do you stop counterfeit parts?',
    acceptedAnswer: {
      '@type': 'Answer',
      text: 'Ask for the supporting records relevant to the specific part and review them before ordering. A part number or product listing alone does not establish authenticity or airworthiness.',
    },
  },
  {
    '@type': 'Question',
    name: 'Can you find obsolete or discontinued parts?',
    acceptedAnswer: {
      '@type': 'Answer',
      text: 'Submit the part number, equipment model, quantity, and any alternate references. Sourcing depends on the specific requirement and availability.',
    },
  },
];

function safeJson(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

export function OrganizationJsonLd() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: safeJson(organizationSchema) }}
    />
  );
}

export function WebsiteJsonLd() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: safeJson(websiteSchema) }}
    />
  );
}

export function FAQJsonLd() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ_SCHEMA,
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: safeJson(schema as unknown as Record<string, unknown>) }}
    />
  );
}

interface BreadcrumbItem {
  name: string;
  url: string;
}

export function BreadcrumbJsonLd({ items }: { items: BreadcrumbItem[] }) {
  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: item.url.startsWith('http') ? item.url : `${siteUrl}${item.url}`,
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: safeJson(schema) }}
    />
  );
}

const localBusinessSchema = {
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  name: SITE_NAME,
  image: `${siteUrl}/logo.png`,
  url: siteUrl,
  ...(hasPhone ? { telephone: SITE_PHONE_TEL } : {}),
  email: SITE_EMAIL,
  address: {
    '@type': 'PostalAddress',
    streetAddress: SITE_ADDRESS.street,
    addressLocality: SITE_ADDRESS.city,
    addressRegion: SITE_ADDRESS.state,
    postalCode: SITE_ADDRESS.zip,
    addressCountry: SITE_ADDRESS.country,
  },
  sameAs: [SITE_SOCIAL.linkedin, SITE_SOCIAL.twitter],
};

export function LocalBusinessJsonLd() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: safeJson(localBusinessSchema) }}
    />
  );
}

const serviceSchema = {
  '@context': 'https://schema.org',
  '@type': 'Service',
  serviceType: 'Gas Turbine Spare Parts Sourcing & Supply',
  provider: {
    '@type': 'Organization',
    name: SITE_NAME,
    url: siteUrl,
  },
  description:
    'Browse gas turbine components by manufacturer, platform, and category. Submit a request to confirm availability, pricing, fitment, and supporting documentation.',
};

export function ServiceJsonLd() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: safeJson(serviceSchema) }}
    />
  );
}

export function AboutPageJsonLd() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: 'About AeroTurbineSpare',
    url: `${siteUrl}/about`,
    description:
      'AeroTurbineSpare focuses on gas turbine and aerospace parts sourcing. Browse by platform, component category, or part reference, and submit an RFQ for specific requirements.',
    mainEntity: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: siteUrl,
    },
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: safeJson(schema) }}
    />
  );
}

export function ContactPageJsonLd() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    name: 'Contact AeroTurbineSpare',
    url: `${siteUrl}/contact`,
    description:
      'Contact AeroTurbineSpare with questions about gas turbine parts, product listings, and sourcing requests.',
    mainEntity: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: siteUrl,
      contactPoint: {
        '@type': 'ContactPoint',
        ...(hasPhone ? { telephone: SITE_PHONE_TEL } : {}),
        contactType: 'sales',
        email: SITE_EMAIL,
      },
    },
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: safeJson(schema) }}
    />
  );
}

export function QualityPageJsonLd() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Part Fitment and Documentation — AeroTurbineSpare',
    url: `${siteUrl}/quality`,
    description:
      'Checklist for confirming gas turbine part references, equipment fitment, availability, pricing, and supporting documentation.',
    about: {
      '@type': 'Organization',
      name: SITE_NAME,
    },
    hasPart: {
      '@type': 'HowTo',
      name: 'Gas Turbine Part Request Checklist',
      step: [
        { '@type': 'HowToStep', name: 'Identify the Part', text: 'Record the part number, manufacturer reference, and equipment model where available.' },
        { '@type': 'HowToStep', name: 'Describe the Application', text: 'Include the stage, assembly position, drawing revision, and required quantity.' },
        { '@type': 'HowToStep', name: 'Request Quote Details', text: 'Ask for current availability, pricing, lead time, and shipping options.' },
        { '@type': 'HowToStep', name: 'Confirm Documentation', text: 'State required records and confirm what is available for the specific part.' },
      ],
    },
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: safeJson(schema) }}
    />
  );
}

export function ReviewJsonLd({ reviews, aggregateRating }: {
  reviews: { author: string; rating: number; body: string; date: string }[];
  aggregateRating: { ratingValue: number; reviewCount: number };
}) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_NAME,
    url: siteUrl,
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: aggregateRating.ratingValue,
      bestRating: 5,
      reviewCount: aggregateRating.reviewCount,
    },
    review: reviews.map((r) => ({
      '@type': 'Review',
      author: { '@type': 'Person', name: r.author },
      datePublished: r.date,
      reviewBody: r.body,
      reviewRating: {
        '@type': 'Rating',
        ratingValue: r.rating,
        bestRating: 5,
      },
    })),
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: safeJson(schema) }}
    />
  );
}

export function ItemListJsonLd({ items, pageTitle }: {
  items: { name: string; url: string; description?: string; image?: string }[];
  pageTitle: string;
}) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: pageTitle,
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      url: item.url.startsWith('http') ? item.url : `${siteUrl}${item.url}`,
      name: item.name,
      ...(item.description ? { description: item.description } : {}),
      ...(item.image ? { image: item.image } : {}),
    })),
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: safeJson(schema) }}
    />
  );
}

export function SpeakableJsonLd() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'AeroTurbineSpare â€” Gas Turbine Spare Parts',
    url: siteUrl,
    speakable: {
      '@type': 'SpeakableSpecification',
      cssSelector: ['.seo-heading', '.seo-description'],
    },
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: safeJson(schema) }}
    />
  );
}
