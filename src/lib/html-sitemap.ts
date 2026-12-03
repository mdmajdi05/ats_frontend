/**
 * HTML Sitemap data builder (server-only).
 *
 * Ye helper ek country ke liye saare publicly reachable pages aggregate karta hai:
 *   - core / static pages
 *   - OEM & gas-turbine platform landing pages
 *   - part categories, product categories, industries
 *   - published blog posts + blog categories & tags
 *   - poora active product catalog (products.json)
 *
 * Wahi JSON sources jo `src/app/sitemap.ts` (XML) use karta hai yahan bhi use
 * hote hain, taaki HTML aur XML sitemap kabhi drift na karein.
 *
 * ⚠️ Slug safety: har slug `isValidSlug()` se validate hota hai — invalid ya
 * empty slug wale links silently skip ho jaate hain (broken URL se bachne ke liye).
 */
import { COUNTRY_CODES, DEFAULT_COUNTRY } from '@/lib/countries';

/** Har HTML sitemap page par kitne links dikhenge. */
export const SITEMAP_PAGE_SIZE = 200;

export type SitemapSectionKey =
  | 'main'
  | 'platform'
  | 'partCategory'
  | 'productCategory'
  | 'brand'
  | 'industry'
  | 'blogPost'
  | 'blogCategory'
  | 'blogTag'
  | 'product';

export interface SitemapLink {
  /** Country-prefixed path, e.g. `/us/products/ge-g61b06` */
  href: string;
  /** Human-readable label */
  label: string;
  /** Kis section ka hissa hai */
  section: SitemapSectionKey;
}

export interface SitemapSectionMeta {
  key: SitemapSectionKey;
  title: string;
  description: string;
  /** Is section me kitne (unique) links hain */
  count: number;
  /** Kaunsa page number is section se shuru hota hai (jump links ke liye) */
  startPage: number;
}

export interface HtmlSitemap {
  country: string;
  sections: SitemapSectionMeta[];
  links: SitemapLink[];
  totalLinks: number;
  totalPages: number;
}

/** Valid country code warna default (`us`). */
export function normalizeCountry(input?: string | null): string {
  return input && COUNTRY_CODES.includes(input) ? input : DEFAULT_COUNTRY;
}

/** Slug safety rule — sirf lowercase alphanumerics + single dashes allowed. */
const isValidSlug = (s: unknown): s is string =>
  typeof s === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s);

/** Truncate a label so grid rows stay tidy. */
function truncate(text: string, max = 72): string {
  const t = (text || '').trim();
  return t.length <= max ? t : `${t.slice(0, max - 1).trimEnd()}…`;
}

const MAIN_PAGES: { path: string; label: string; countryPrefix: boolean }[] = [
  { path: '', label: 'Home', countryPrefix: true },
  { path: '/brands', label: 'All Brands', countryPrefix: true },
  { path: '/part-numbers', label: 'Part Number Index', countryPrefix: true },
  { path: '/products', label: 'Products', countryPrefix: true },
  // `/categories` has no country variant by design (see src/proxy.ts NO_COUNTRY_PAGES)
  { path: '/categories', label: 'All Categories', countryPrefix: false },
  { path: '/industries', label: 'Industries', countryPrefix: true },
  { path: '/blog', label: 'Knowledge Base', countryPrefix: true },
  { path: '/rfq', label: 'Request a Quote', countryPrefix: true },
  { path: '/cross-reference', label: 'Cross-Reference Tool', countryPrefix: true },
  { path: '/parts/compare', label: 'Compare Parts', countryPrefix: true },
  { path: '/about', label: 'About Us', countryPrefix: true },
  { path: '/quality', label: 'Quality Assurance', countryPrefix: true },
  { path: '/contact', label: 'Contact Us', countryPrefix: true },
  { path: '/privacy', label: 'Privacy Policy', countryPrefix: true },
  { path: '/terms', label: 'Terms & Conditions', countryPrefix: true },
];

const PLATFORM_PAGES: { path: string; label: string }[] = [
  { path: '/ge-gas-turbine-parts', label: 'GE Gas Turbine Parts' },
  { path: '/ge-frame-6b-parts', label: 'GE Frame 6B Parts' },
  { path: '/ge-frame-7fa-parts', label: 'GE Frame 7FA Parts' },
  { path: '/ge-frame-9e-parts', label: 'GE Frame 9E Parts' },
  { path: '/ge-lm2500-parts', label: 'GE LM2500 Parts' },
  { path: '/ge-lm6000-parts', label: 'GE LM6000 Parts' },
  { path: '/ms6001-parts', label: 'Siemens MS6001 Parts' },
  { path: '/ms7001-parts', label: 'Siemens MS7001 Parts' },
  { path: '/siemens-gas-turbine-parts', label: 'Siemens Gas Turbine Parts' },
  { path: '/siemens-sgt800-parts', label: 'Siemens SGT-800 Parts' },
  { path: '/rolls-royce-turbine-parts', label: 'Rolls-Royce Turbine Parts' },
  { path: '/rolls-royce-rb211-parts', label: 'Rolls-Royce RB211 Parts' },
  { path: '/solar-turbines-parts', label: 'Solar Turbines Parts' },
  { path: '/parts/combustion-liners', label: 'Combustion Liners' },
  { path: '/parts/fuel-nozzles', label: 'Fuel Nozzles' },
  { path: '/parts/turbine-blades', label: 'Turbine Blades' },
  { path: '/parts/transition-pieces', label: 'Transition Pieces' },
  { path: '/parts/turbine-shrouds', label: 'Turbine Shrouds' },
  { path: '/parts/turbine-discs', label: 'Turbine Discs' },
];

const SECTION_META: Record<SitemapSectionKey, { title: string; description: string }> = {
  main: { title: 'Main Pages', description: 'Core navigation and informational pages' },
  platform: { title: 'Turbines & Platforms', description: 'OEM and gas turbine platform landing pages' },
  partCategory: { title: 'Part Categories', description: 'Parts grouped by component family' },
  productCategory: { title: 'Product Categories', description: 'Curated product collections' },
  brand: { title: 'Brands & Manufacturers', description: 'OEM and supplier brands with live inventory' },
  industry: { title: 'Industries', description: 'Parts and services by industry' },
  blogPost: { title: 'Knowledge Base Articles', description: 'Guides and technical articles' },
  blogCategory: { title: 'Blog Categories', description: 'Articles grouped by topic' },
  blogTag: { title: 'Blog Tags', description: 'Articles grouped by tag' },
  product: { title: 'Products', description: 'Every turbine spare part available to source' },
};

type RawSection = {
  key: SitemapSectionKey;
  links: { href: string; label: string }[];
};

interface CategoryBundle {
  partCategories?: { slug?: string; name?: string }[];
  productCategories?: { slug?: string; name?: string }[];
}

interface IndustryItem { slug?: string; name?: string }
interface BlogPostItem { slug?: string; title?: string; status?: string; publishedAt?: string }
interface BlogTaxonomy { slug?: string; name?: string }
interface ProductItem { id?: string; slug?: string; partNumber?: string; shortDescription?: string; description?: string }

/**
 * Build the complete HTML sitemap for a country.
 * Data sources missing/ failing hone par wo section simply skip ho jaata hai.
 */
export async function buildHtmlSitemap(countryInput?: string | null): Promise<HtmlSitemap> {
  const country = normalizeCountry(countryInput);
  const p = (path: string) => `/${country}${path}`;
  const raw: RawSection[] = [];

  // ── 1. Main / static pages ────────────────────────────────
  raw.push({
    key: 'main',
    links: MAIN_PAGES.map(({ path, label, countryPrefix }) => ({
      href: countryPrefix ? p(path) : path,
      label,
    })),
  });

  // ── 2. Platform landing pages ─────────────────────────────
  raw.push({
    key: 'platform',
    links: PLATFORM_PAGES.map(({ path, label }) => ({ href: p(path), label })),
  });

  // ── 3 & 4. Part + Product categories ──────────────────────
  try {
    const { default: categories } = (await import('@/data/categories/categories.json')) as {
      default: CategoryBundle;
    };
    raw.push({
      key: 'partCategory',
      links: (categories.partCategories ?? [])
        .filter((c) => isValidSlug(c.slug))
        .map((c) => ({ href: p(`/parts/${c.slug}`), label: c.name || String(c.slug) })),
    });
    raw.push({
      key: 'productCategory',
      links: (categories.productCategories ?? [])
        .filter((c) => isValidSlug(c.slug))
        .map((c) => ({ href: p(`/categories/${c.slug}`), label: c.name || String(c.slug) })),
    });
  } catch { /* categories unavailable — skip */ }

  // ── 4b. Brands (manufacturers) ──────────────────────────
  try {
    const { getBrands } = await import("@/lib/catalog-data");
    const brands = getBrands();
    raw.push({
      key: "brand",
      links: brands
        .filter((b) => isValidSlug(b.slug))
        .map((b) => ({ href: p(`/brands/${b.slug}`), label: b.name })),
    });
  } catch { /* brands unavailable — skip */ }

  // ── 5. Industries ─────────────────────────────────────────
  try {
    const { default: industries } = (await import('@/data/industries/industries.json')) as {
      default: IndustryItem[];
    };
    raw.push({
      key: 'industry',
      links: industries
        .filter((i) => isValidSlug(i.slug))
        .map((i) => ({ href: p(`/industries/${i.slug}`), label: i.name || String(i.slug) })),
    });
  } catch { /* industries unavailable — skip */ }

  // ── 6 & 7. Blog posts, categories & tags ──────────────────
  try {
    const [{ default: posts }, { default: cats }, { default: tags }] = (await Promise.all([
      import('@/data/blog/posts.json'),
      import('@/data/blog/categories.json'),
      import('@/data/blog/tags.json'),
    ])) as [
      { default: BlogPostItem[] },
      { default: BlogTaxonomy[] },
      { default: BlogTaxonomy[] },
    ];

    raw.push({
      key: 'blogPost',
      links: posts
        .filter((post) => post.status === 'Published' && isValidSlug(post.slug))
        .map((post) => ({ href: p(`/blog/${post.slug}`), label: post.title || String(post.slug) })),
    });
    raw.push({
      key: 'blogCategory',
      links: cats
        .filter((c) => isValidSlug(c.slug))
        .map((c) => ({ href: p(`/blog/category/${c.slug}`), label: c.name || String(c.slug) })),
    });
    raw.push({
      key: 'blogTag',
      links: tags
        .filter((t) => isValidSlug(t.slug))
        .map((t) => ({ href: p(`/blog/tag/${t.slug}`), label: t.name || String(t.slug) })),
    });
  } catch { /* blog data unavailable — skip */ }

  // ── 8. Full product catalog ───────────────────────────────
  try {
    const { default: products } = (await import('@/data/products/products.json')) as {
      default: ProductItem[];
    };
    raw.push({
      key: 'product',
      links: products
        .filter((prod) => isValidSlug(prod.slug || prod.id))
        .map((prod) => {
          const sd = prod.shortDescription || prod.description || '';
          return {
            href: p(`/products/${prod.slug || prod.id}`),
            label: sd ? `${prod.partNumber || prod.id} — ${truncate(sd)}` : String(prod.partNumber || prod.slug || prod.id),
          };
        }),
    });
  } catch { /* products unavailable — skip */ }

  // ── Dedupe + flatten (order preserved) ────────────────────
  const seen = new Set<string>();
  const links: SitemapLink[] = [];
  const sections: SitemapSectionMeta[] = [];

  for (const group of raw) {
    const startIndex = links.length;
    let added = 0;
    for (const link of group.links) {
      if (!link.href || seen.has(link.href)) continue;
      seen.add(link.href);
      links.push({ href: link.href, label: link.label, section: group.key });
      added += 1;
    }
    if (added > 0) {
      sections.push({
        key: group.key,
        title: SECTION_META[group.key].title,
        description: SECTION_META[group.key].description,
        count: added,
        startPage: Math.floor(startIndex / SITEMAP_PAGE_SIZE) + 1,
      });
    }
  }

  return {
    country,
    sections,
    links,
    totalLinks: links.length,
    totalPages: Math.max(1, Math.ceil(links.length / SITEMAP_PAGE_SIZE)),
  };
}
