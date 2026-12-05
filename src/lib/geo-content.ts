/**
 * Single source of truth for AEO/GEO copy and site facts.
 *
 * Pure functions, no React: safe to import from any server component.
 * Every FAQ answer is built from real catalog data (counts, brands, categories,
 * conditions), so each page gets different, quotable facts instead of one
 * paragraph repeated across hundreds of URLs.
 *
 * Only edit SITE_FACTS when a business fact changes. Everything below reads from it.
 */

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? 'https://aeroturbinespare.com'
).replace(/\/$/, '');

export const SITE_FACTS = {
  name: 'AeroTurbineSpare',
  // VERIFY: only keep this if the team can honour it. It appears in FAQ answers.
  rfqResponse: 'within 24 hours',
} as const;

export interface Faq {
  question: string;
  answer: string;
}

/** Minimal shape of the facet objects returned by get*Facets() in catalog-data. */
export interface FacetLike {
  label: string;
  count: number;
}

export const fmt = (n: number) => n.toLocaleString('en-US');

export const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

/** "A", "A and B", "A, B and C" */
export function joinList(items: string[], max = items.length): string {
  const list = items.slice(0, max).filter(Boolean);
  if (list.length <= 1) return list.join('');
  if (list.length === 2) return `${list[0]} and ${list[1]}`;
  return `${list.slice(0, -1).join(', ')} and ${list[list.length - 1]}`;
}

export function absoluteUrl(path: string): string {
  if (/^https?:\/\//.test(path)) return path;
  return `${SITE_URL}${path.startsWith('/') ? '' : '/'}${path}`;
}

const byCountDesc = (a: FacetLike, b: FacetLike) => b.count - a.count;

const withPeriod = (text: string) => {
  const t = text.trim();
  return /[.!?]$/.test(t) ? t : `${t}.`;
};

/* -------------------------------------------------------------------------- */
/* Shared answers                                                             */
/* -------------------------------------------------------------------------- */

const QUOTE_STEPS =
  'Use the RFQ form and include the part number, quantity, turbine model or application, and delivery destination.';

const quoteAnswer = () =>
  `${QUOTE_STEPS} The team confirms current pricing, availability, lead time and available documentation for the specific part, and aims to respond ${SITE_FACTS.rfqResponse}. Mark the request as urgent for outage situations.`;

/* -------------------------------------------------------------------------- */
/* Brand page                                                                 */
/* -------------------------------------------------------------------------- */

export interface BrandContentInput {
  name: string;
  partCount: number;
  /** Brand-specific facets, e.g. getCategoryFacets(allBrandProducts) */
  categories: FacetLike[];
  types: FacetLike[];
  conditions: FacetLike[];
  relatedBrands: string[];
}

export function buildBrandOverview(i: BrandContentInput): string {
  const cats = [...i.categories].sort(byCountDesc).map((c) => c.label);
  const types = [...i.types].sort(byCountDesc).map((t) => t.label);
  const parts = [
    `${i.name} spare parts: ${fmt(i.partCount)} part numbers across ${i.categories.length} ${plural(
      i.categories.length,
      'category',
      'categories',
    )}${cats.length ? `, mainly ${joinList(cats, 3)}` : ''}.`,
    types.length ? `Part types include ${joinList(types, 4)}.` : '',
    'Availability, condition and documentation are confirmed by quote.',
  ];
  return parts.filter(Boolean).join(' ');
}

export function buildBrandFaqs(i: BrandContentInput): Faq[] {
  const cats = [...i.categories].sort(byCountDesc);
  const types = [...i.types].sort(byCountDesc);
  const conditions = [...i.conditions].sort(byCountDesc);
  const faqs: Faq[] = [];

  faqs.push({
    question: `What ${i.name} parts does ${SITE_FACTS.name} supply?`,
    answer: `${SITE_FACTS.name} lists ${fmt(i.partCount)} ${i.name} part numbers across ${
      i.categories.length
    } ${plural(i.categories.length, 'category', 'categories')}${
      cats.length ? `, mainly ${joinList(cats.map((c) => c.label), 3)}` : ''
    }.${
      types.length ? ` Common part types include ${joinList(types.map((t) => t.label), 4)}.` : ''
    } Parts that are not listed online are not shown as available, so send the part number for a sourcing review.`,
  });

  if (cats.length > 1) {
    faqs.push({
      question: `Which ${i.name} categories have the most part numbers?`,
      answer: `The largest ${i.name} categories by listed part numbers are ${joinList(
        cats.slice(0, 5).map((c) => `${c.label} (${fmt(c.count)})`),
      )}.`,
    });
  }

  if (conditions.length) {
    faqs.push({
      question: `Are ${i.name} parts available new, used or refurbished?`,
      answer: `The ${i.name} listings carry these condition labels: ${joinList(
        conditions.map((c) => `${c.label} (${fmt(c.count)})`),
      )}. Condition, availability and supporting documents for a specific part are confirmed in the quote.`,
    });
  }

  faqs.push({
    question: `How do I get a quote for a ${i.name} part?`,
    answer: quoteAnswer(),
  });

  faqs.push({
    question: `Can you source ${i.name} parts that are not listed?`,
    answer: `Yes. Send the part number, turbine model and quantity for a sourcing review. Parts that are not listed online are not represented as available; current availability and pricing are confirmed by quote.`,
  });

  if (i.relatedBrands.length) {
    faqs.push({
      question: `Which other manufacturers supply parts in the same categories as ${i.name}?`,
      answer: `Manufacturers with part numbers in the same categories include ${joinList(
        i.relatedBrands,
        6,
      )}. Each has its own page with filters for category, part type and condition.`,
    });
  }

  return faqs;
}

/* -------------------------------------------------------------------------- */
/* Category page                                                              */
/* -------------------------------------------------------------------------- */

export interface CategoryContentInput {
  name: string;
  short: string;
  group: string;
  description: string;
  features: string[];
  /** Number of part numbers actually listed for this category */
  partCount: number;
  brands: FacetLike[];
  types: FacetLike[];
  conditions: FacetLike[];
  siblings: string[];
}

export function buildCategoryOverview(i: CategoryContentInput): string {
  const brands = [...i.brands].sort(byCountDesc).map((b) => b.label);
  if (i.partCount > 0) {
    return [
      `${i.name}: ${fmt(i.partCount)} part numbers from ${brands.length} ${plural(
        brands.length,
        'brand',
        'brands',
      )}${brands.length ? `, led by ${joinList(brands, 3)}` : ''}.`,
      i.features.length ? `Typical items: ${i.features.slice(0, 4).join('; ')}.` : '',
      'Availability, condition and documentation are confirmed by quote.',
    ]
      .filter(Boolean)
      .join(' ');
  }
  return `${withPeriod(i.description)} No part numbers are listed online for this category yet; send a sourcing request and the team will review options.`;
}

export function buildCategoryFaqs(i: CategoryContentInput): Faq[] {
  const brands = [...i.brands].sort(byCountDesc);
  const types = [...i.types].sort(byCountDesc);
  const conditions = [...i.conditions].sort(byCountDesc);
  const faqs: Faq[] = [];

  faqs.push({
    question: `What is included in ${i.name}?`,
    answer: `${withPeriod(i.description)}${
      i.features.length ? ` Typical items: ${i.features.join('; ')}.` : ''
    }`,
  });

  if (i.partCount > 0) {
    faqs.push({
      question: `How many part numbers are listed in ${i.short}?`,
      answer: `${fmt(i.partCount)} part numbers are currently listed in ${i.name} from ${
        brands.length
      } ${plural(brands.length, 'brand', 'brands')}${
        brands.length ? `, including ${joinList(brands.map((b) => b.label), 4)}` : ''
      }.${
        types.length ? ` The most common part types are ${joinList(types.map((t) => t.label), 4)}.` : ''
      }`,
    });
  } else {
    faqs.push({
      question: `Are ${i.short} parts listed online?`,
      answer: `No part numbers are listed online for ${i.name} yet. Send the part number, turbine model and quantity for a sourcing review; availability and pricing are confirmed by quote.`,
    });
  }

  if (brands.length) {
    faqs.push({
      question: `Which brands are available in ${i.short}?`,
      answer: `${i.name} includes part numbers from ${joinList(
        brands.slice(0, 8).map((b) => `${b.label} (${fmt(b.count)})`),
      )}.`,
    });
  }

  if (conditions.length) {
    faqs.push({
      question: `What condition are ${i.short} parts supplied in?`,
      answer: `Listings in this category carry these condition labels: ${joinList(
        conditions.map((c) => `${c.label} (${fmt(c.count)})`),
      )}. Confirm condition and documentation for your part number in the quote.`,
    });
  }

  faqs.push({
    question: `How do I request a quote for ${i.short}?`,
    answer: quoteAnswer(),
  });

  if (i.siblings.length) {
    faqs.push({
      question: `What other ${i.group} categories can I browse?`,
      answer: `Related categories in ${i.group} include ${joinList(i.siblings, 6)}.`,
    });
  }

  return faqs;
}

/* -------------------------------------------------------------------------- */
/* Index pages                                                                */
/* -------------------------------------------------------------------------- */

export interface GroupSummary {
  name: string;
  count: number;
  examples: string[];
}

export function buildCategoriesIndexFaqs(i: {
  categoryCount: number;
  totalParts: number;
  groups: GroupSummary[];
}): Faq[] {
  const platformHints = i.groups
    .filter((g) => g.examples.length)
    .slice(0, 3)
    .map((g) => `${g.name} includes ${joinList(g.examples, 3)}`);

  return [
    {
      question: 'How are the turbine spare part categories organized?',
      answer: `The catalog has ${fmt(i.categoryCount)} categories and ${fmt(
        i.totalParts,
      )} part numbers, organized into ${i.groups.length} groups: ${joinList(
        i.groups.map((g) => `${g.name} (${g.count})`),
      )}.`,
    },
    {
      question: 'How do I find the right category for my turbine?',
      answer: `Start with the group that matches your equipment. ${platformHints.join('. ')}${
        platformHints.length ? '.' : ''
      } Then open a category to filter by brand, part type, condition and availability.`,
    },
    {
      question: 'Can I search by NSN or CAGE code?',
      answer:
        'Yes. The catalog includes NSN-referenced and CAGE-code categories, and the product search can be filtered by NSN or CAGE code. Supporting documentation for a specific part is confirmed in the quote.',
    },
    {
      question: 'What if my part is not in any category?',
      answer: `Send the part number, turbine model and quantity through the RFQ form for a sourcing review. Parts that are not listed online are not represented as available; ${SITE_FACTS.name} confirms availability and pricing by quote.`,
    },
    {
      question: 'How do I request a quote?',
      answer: quoteAnswer(),
    },
  ];
}

export function buildBrandsIndexFaqs(i: {
  brandCount: number;
  totalParts: number;
  categoryCount: number;
  topBrands: { name: string; count: number }[];
}): Faq[] {
  return [
    {
      question: 'Which turbine manufacturers does AeroTurbineSpare supply parts for?',
      answer: `The catalog covers ${fmt(i.brandCount)} manufacturers and ${fmt(
        i.totalParts,
      )} part numbers. The largest by listed part numbers are ${joinList(
        i.topBrands.slice(0, 6).map((b) => `${b.name} (${fmt(b.count)})`),
      )}.`,
    },
    {
      question: 'How do I find parts for my turbine manufacturer?',
      answer: `Open the manufacturer page, then filter its part numbers by category, part type, condition and availability. The catalog is organized into ${fmt(
        i.categoryCount,
      )} categories, and each brand page lists the categories where that manufacturer has part numbers.`,
    },
    {
      question: 'Does the catalog include OEM, aftermarket and legacy parts?',
      answer:
        'The catalog includes OEM, aftermarket and legacy part numbers. The source, condition and documentation for a specific part are confirmed in the quote.',
    },
    {
      question: 'What if my manufacturer or part is not listed?',
      answer: `Send the part number, turbine model and quantity through the RFQ form for a sourcing review. Parts that are not listed online are not represented as available; ${SITE_FACTS.name} confirms availability and pricing by quote.`,
    },
    {
      question: 'How do I request a quote?',
      answer: quoteAnswer(),
    },
  ];
}
