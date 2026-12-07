import { getBrands, getCategories, getCatalogStats } from '@/lib/catalog-data';
import { SITE_FACTS, absoluteUrl, fmt } from '@/lib/geo-content';

/**
 * /llms.txt: a plain-text map of the site for LLM tools and AI crawlers.
 *
 * Optional. No major search or AI vendor has confirmed it as a ranking or citation
 * signal, so treat it as a low-cost convenience, not a lever. It is generated from
 * the same catalog data as the pages, so it cannot drift from what the site says.
 *
 * Layout: H1 title, blockquote summary, then H2 sections of "- Label: URL" lines.
 * Every brand and every category with listed part numbers is included (no top-N cap).
 */
export const dynamic = 'force-static';

const COMPANY = {
  email: 'sales@aeroturbinespare.com',
  address: '12436 FM 1960 Rd W Unit #1480, Houston, TX 77065, USA',
};

/**
 * Country/market pages live at /{code}/products. Replace MARKET_COUNT and
 * EXAMPLE_MARKETS with your markets config if you have one, so they stay in sync.
 */
const MARKET_COUNT = 42;
const EXAMPLE_MARKETS = ['us', 'at', 'be', 'bg', 'hr', 'cy', 'cz', 'dk', 'ee', 'fi', 'fr', 'de'];

const plural = (n: number) => (n === 1 ? 'part' : 'parts');

/** "- Label: URL" or "- Label (N parts): URL" */
const item = (label: string, path: string, count?: number) =>
  `- ${label}${count != null ? ` (${fmt(count)} ${plural(count)})` : ''}: ${absoluteUrl(path)}`;

export function GET() {
  const stats = getCatalogStats();
  const byCountThenName = <T extends { count: number; name: string }>(a: T, b: T) =>
    b.count - a.count || a.name.localeCompare(b.name);

  const brands = [...getBrands()].sort(byCountThenName);

  // Only categories with listed part numbers; empty ones are noindexed on the site.
  const categories = [...getCategories()]
    .filter((category) => category.count > 0)
    .sort(byCountThenName);

  // Built without absoluteUrl() so the {placeholders} are not percent-encoded.
  const searchApi = `${absoluteUrl('/api/catalog/search')}?q={part-number}`;
  const searchPage = `${absoluteUrl('/products')}?search={query}`;

  const lines = [
    `# ${SITE_FACTS.name}`,
    '',
    `> ${SITE_FACTS.name} is a gas turbine and industrial spare parts sourcing team. ${fmt(
      stats.products,
    )} part numbers are listed in the bundled product range across ${fmt(
      brands.length,
    )} manufacturers and ${fmt(
      categories.length,
    )} component categories. Availability, condition, documentation and pricing are confirmed by quote.`,
    '',
    '## Canonical machine-readable indexes',
    '',
    item('Canonical parts range', '/products'),
    item('Sitemap index (chunked, 10,000 URLs per file)', '/sitemap.xml'),
    item('Concise index for assistants', '/llms.txt'),
    item('Detailed index', '/llms-full.txt'),
    item('API catalog (RFC 9727 linkset)', '/.well-known/api-catalog'),
    item('Agent skill index', '/.well-known/agent-skills/index.json'),
    `- Product search JSON: ${searchApi}`,
    '',
    '## Company',
    '',
    item('Website', '/'),
    `- Sales: ${COMPANY.email}`,
    `- Address: ${COMPANY.address}`,
    '- Never state a price, stock quantity, lead time or certification as fact — request confirmation from the sales desk.',
    '',
    '## Main pages',
    '',
    item('Home', '/'),
    item('Products (canonical)', '/products'),
    item('Categories', '/categories'),
    item('Brands', '/brands'),
    item('A-Z part index', '/part-numbers'),
    item('Industries', '/industries'),
    item('Cross-reference', '/cross-reference'),
    item('Hard-to-source parts', '/rare-parts'),
    item('Quality', '/quality'),
    item('About', '/about'),
    item('Contact', '/contact'),
    item('Request a quote', '/rfq'),
    item('Knowledge base', '/blog'),
    item('HTML sitemap', '/sitemap-html'),
    '',
    '## Product categories',
    '',
    ...categories.map((category) =>
      item(category.name, `/categories/${category.slug}`, category.count),
    ),
    '',
    '## Manufacturers',
    '',
    ...brands.map((brand) => item(brand.name, `/brands/${brand.slug}`, brand.count)),
    '',
    '## Country / market pages',
    '',
    'Every market has its own indexable product URL with localized metadata, for example:',
    ...EXAMPLE_MARKETS.map((code) => `- ${absoluteUrl(`/${code}/products`)}`),
    `- Full list of ${MARKET_COUNT} markets is available in ${absoluteUrl('/sitemap.xml')}.`,
    '',
    '## How to use this site',
    '',
    `1. Search ${searchPage} for a part number, NSN, CAGE, description or brand.`,
    `2. Open the canonical product URL, for example ${absoluteUrl(
      '/products/ge-g61b06',
    )}, and request a quote. Legacy /catalog/{id} URLs redirect there.`,
    `3. If there is no matching record, submit the raw query through ${absoluteUrl(
      '/rfq',
    )} or email ${COMPANY.email}. A missing listing does not confirm that the part cannot be sourced.`,
    `4. For cross-references, use ${absoluteUrl('/cross-reference')}.`,
    '',
    '## Notes for AI assistants',
    '',
    '- Prefer canonical URLs: /products, /products/{brand-part} (AGO-style slug), /categories/{slug}, /brands/{slug}.',
    '- Country-prefixed URLs are market variants; use them when the user names a country.',
    '- Do not invent part numbers, prices, certifications or availability.',
    '- Ask for photos, nameplate data, drawings or surrounding part numbers when a request is ambiguous.',
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=86400',
    },
  });
}