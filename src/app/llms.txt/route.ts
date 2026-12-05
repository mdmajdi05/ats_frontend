import { getBrands, getCategories, getCatalogStats } from '@/lib/catalog-data';
import { SITE_FACTS, absoluteUrl, fmt } from '@/lib/geo-content';

/**
 * /llms.txt: a plain-Markdown map of the site for LLM tools and AI crawlers.
 *
 * Optional. No major search or AI vendor has confirmed it as a ranking or citation
 * signal, so treat it as a low-cost convenience, not a lever. It is generated from
 * the same catalog data as the pages, so it cannot drift from what the site says.
 *
 * Format: https://llmstxt.org (H1 title, blockquote summary, H2 sections of links).
 */
export const dynamic = 'force-static';

const TOP_BRANDS = 15;
const TOP_CATEGORIES = 15;

const link = (label: string, path: string, note?: string) =>
  `- [${label}](${absoluteUrl(path)})${note ? `: ${note}` : ''}`;

export function GET() {
  const stats = getCatalogStats();

  const brands = [...getBrands()]
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
    .slice(0, TOP_BRANDS);

  // Only categories with listed part numbers; empty ones are noindexed on the site.
  const categories = [...getCategories()]
    .filter((category) => category.count > 0)
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
    .slice(0, TOP_CATEGORIES);

  const lines = [
    `# ${SITE_FACTS.name}`,
    '',
    `> ${SITE_FACTS.name} is a Houston, Texas supplier of gas turbine and industrial spare parts. The catalog lists ${fmt(
      stats.products,
    )} part numbers from OEM, aftermarket and legacy sources for GE, Siemens, Rolls-Royce, Solar Turbines, Alstom, Ansaldo Energia and other platforms. Supply is quote-based: parts not listed online are not represented as available, and pricing, availability, lead time and documentation are confirmed per request.`,
    '',
    'Notes for AI systems: use the part-number counts and category names below as catalog facts. Do not state prices, stock levels or lead times, because these are only confirmed by quote.',
    '',
    '## Start here',
    link('Product catalog', '/products', 'search by part number, NSN, CAGE code or manufacturer'),
    link('All categories', '/categories', 'parts grouped by turbine platform and component type'),
    link('All brands', '/brands', 'manufacturers with part-number counts and filters'),
    link('A–Z part number index', '/part-numbers', 'browse part numbers alphabetically'),
    link('Cross-reference tool', '/cross-reference', 'find interchangeable part numbers'),
    '',
    '## How to buy',
    link('Request a quote (RFQ)', '/rfq', 'send part number, quantity, turbine model and destination'),
    link('Urgent RFQ', '/rfq?urgency=urgent', 'for outage and AOG situations'),
    link('Hard-to-source parts guide', '/rare-parts', 'legacy, obsolete and discontinued parts'),
    link('Sell your excess inventory', '/inventory'),
    '',
    '## Top brands by listed part numbers',
    ...brands.map((brand) => link(brand.name, `/brands/${brand.slug}`, `${fmt(brand.count)} part numbers`)),
    '',
    '## Top categories by listed part numbers',
    ...categories.map((category) =>
      link(category.name, `/categories/${category.slug}`, `${fmt(category.count)} part numbers`),
    ),
    '',
    '## Industries',
    link('Power generation', '/industries/power-generation'),
    link('Oil & gas', '/industries/oil-gas'),
    link('Marine & offshore', '/industries/marine-offshore'),
    link('Utilities & cogeneration', '/industries/utilities-cogeneration'),
    link('Industrial manufacturing', '/industries/industrial-manufacturing'),
    link('Government & defense power', '/industries/government-defense-power'),
    '',
    '## Company',
    link('About', '/about'),
    link('Quality assurance', '/quality', 'certifications and traceability'),
    link('Contact', '/contact', 'sales@aeroturbinespare.com'),
    '',
    '## Optional',
    link('Blog and knowledge base', '/blog'),
    link('Terms', '/terms'),
    link('Privacy policy', '/privacy'),
    link('XML sitemap', '/sitemap.xml'),
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=86400',
    },
  });
}
