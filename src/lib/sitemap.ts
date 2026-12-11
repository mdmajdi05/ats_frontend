import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/constants';
import { COUNTRY_CODES } from '@/lib/countries';
import { getBrands, getCategories, slugify } from '@/lib/catalog-data';
import productsJson from '@/data/products/products.json';
import postsJson from '@/data/blog/posts.json';
import blogCategoriesJson from '@/data/blog/categories.json';
import blogTagsJson from '@/data/blog/tags.json';
import categoriesJson from '@/data/categories/categories.json';

const baseUrl = SITE_URL;

/**
 * Google accepts at most 50,000 URLs (and 50 MB) per sitemap file. The
 * product range plus blog/category/brand hubs is split into chunks so no single
 * file ever approaches that limit, and crawlers can fetch chunks in parallel.
 *
 * Chunk 0  → every non-product route (hubs, categories, brands, blog, …)
 * Chunk 1+ → product detail URLs, PRODUCTS_PER_SITEMAP per chunk
 */
export const PRODUCTS_PER_SITEMAP = 10_000;

interface RawProduct {
  id: string;
  slug?: string;
  partNumber?: string;
  manufacturer?: string;
  updatedAt?: string;
  createdAt?: string;
}

interface RawPost {
  slug: string;
  publishedAt?: string;
  updatedAt?: string;
}

const PRODUCTS = productsJson as unknown as RawProduct[];
const BLOG_POSTS = postsJson as unknown as RawPost[];
const BLOG_CATEGORIES = blogCategoriesJson as unknown as Array<{ slug: string }>;
const BLOG_TAGS = blogTagsJson as unknown as Array<{ slug: string }>;

const CATEGORY_BUNDLE = categoriesJson as unknown as {
  industries?: Array<{ slug: string }>;
  partCategories?: Array<{ slug: string }>;
  productCategories?: Array<{ slug: string }>;
};

/** Slug safety rule (AGENTS.md) — never emit an invalid URL to the sitemap. */
const isValidSlug = (value: string) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);

const LANDING_PAGES = [
  'ge-gas-turbine-parts',
  'ge-frame-6b-parts',
  'ge-frame-7fa-parts',
  'ge-frame-9e-parts',
  'ms6001-parts',
  'ms7001-parts',
  'ge-lm2500-parts',
  'ge-lm6000-parts',
  'siemens-gas-turbine-parts',
  'siemens-sgt800-parts',
  'rolls-royce-turbine-parts',
  'rolls-royce-rb211-parts',
  'solar-turbines-parts',
  'parts/combustion-liners',
  'parts/fuel-nozzles',
  'parts/turbine-blades',
  'parts/transition-pieces',
  'parts/turbine-shrouds',
  'parts/turbine-discs',
];

const STATIC_ROUTES: Array<{
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'];
  priority: number;
}> = [
  { path: '', changeFrequency: 'daily', priority: 1.0 },
  { path: '/products', changeFrequency: 'daily', priority: 0.95 },
  { path: '/categories', changeFrequency: 'weekly', priority: 0.85 },
  { path: '/brands', changeFrequency: 'weekly', priority: 0.85 },
  { path: '/part-numbers', changeFrequency: 'weekly', priority: 0.8 },
  { path: '/industries', changeFrequency: 'weekly', priority: 0.8 },
  { path: '/blog', changeFrequency: 'daily', priority: 0.85 },
  { path: '/about', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/quality', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/contact', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/rare-parts', changeFrequency: 'weekly', priority: 0.8 },
  { path: '/cross-reference', changeFrequency: 'weekly', priority: 0.7 },
  { path: '/inventory', changeFrequency: 'monthly', priority: 0.6 },
  { path: '/parts/compare', changeFrequency: 'weekly', priority: 0.6 },
  { path: '/sitemap-html', changeFrequency: 'weekly', priority: 0.4 },
  { path: '/privacy', changeFrequency: 'yearly', priority: 0.3 },
  { path: '/terms', changeFrequency: 'yearly', priority: 0.3 },
];

/**
 * Every market URL is indexable (unique title/description/canonical/hreflang
 * plus a localized service strip), so hubs and parts are emitted for all
 * country prefixes in addition to the un-prefixed x-default URLs.
 */
function countryVariants(entries: MetadataRoute.Sitemap): MetadataRoute.Sitemap {
  const variants: MetadataRoute.Sitemap = [];
  for (const country of COUNTRY_CODES) {
    for (const entry of entries) {
      const isHome = entry.url === baseUrl;
      if (!isHome && !entry.url.startsWith(`${baseUrl}/`)) continue;
      variants.push({
        ...entry,
        url: isHome
          ? `${baseUrl}/${country}`
          : `${baseUrl}/${country}${entry.url.slice(baseUrl.length)}`,
        // Country mirrors are slightly less authoritative than x-default.
        priority: entry.priority ? Math.max(0.3, entry.priority - 0.1) : undefined,
      });
    }
  }
  return variants;
}

interface SitemapProduct {
  slug: string;
  lastModified: string;
}

/** Slugs are precomputed once; 2.3M URL objects are never held in memory. */
const SITEMAP_PRODUCTS: SitemapProduct[] = PRODUCTS.map((product) => ({
  slug: product.slug || slugify(`${product.manufacturer || 'Various'}-${product.partNumber || 'part'}`),
  lastModified: product.updatedAt || product.createdAt || '2026-01-01T00:00:00.000Z',
})).filter((product) => isValidSlug(product.slug));

const VARIANTS_PER_PRODUCT = COUNTRY_CODES.length + 1;
const PRODUCT_URL_COUNT = SITEMAP_PRODUCTS.length * VARIANTS_PER_PRODUCT;

/** Chunk ids: 0 holds every non-product route, 1..N hold product URLs. */
export function generateSitemaps(): Array<{ id: number }> {
  const chunks = Math.max(1, Math.ceil(PRODUCT_URL_COUNT / PRODUCTS_PER_SITEMAP));
  return Array.from({ length: chunks + 1 }, (_, id) => ({ id }));
}

function staticRoutes(): MetadataRoute.Sitemap {
  const now = new Date();
  return STATIC_ROUTES.map(({ path, changeFrequency, priority }) => ({
    url: `${baseUrl}${path}`,
    lastModified: now,
    changeFrequency,
    priority,
  }));
}

function landingRoutes(): MetadataRoute.Sitemap {
  const now = new Date();
  return LANDING_PAGES.map((path) => ({
    url: `${baseUrl}/${path}`,
    lastModified: now,
    changeFrequency: 'weekly' as const,
    priority: 0.9,
  }));
}

function categoryRoutes(): MetadataRoute.Sitemap {
  const now = new Date();
  return getCategories()
    .filter((category) => isValidSlug(category.slug))
    .map((category) => ({
      url: `${baseUrl}/categories/${category.slug}`,
      lastModified: now,
      changeFrequency: 'weekly' as const,
      priority: 0.75,
    }));
}

function brandRoutes(): MetadataRoute.Sitemap {
  const now = new Date();
  return getBrands()
    .filter((brand) => isValidSlug(brand.slug))
    .map((brand) => ({
      url: `${baseUrl}/brands/${brand.slug}`,
      lastModified: now,
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    }));
}

function taxonomyRoutes(): MetadataRoute.Sitemap {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [];

  for (const industry of CATEGORY_BUNDLE.industries ?? []) {
    if (!industry.slug || !isValidSlug(industry.slug)) continue;
    entries.push({
      url: `${baseUrl}/industries/${industry.slug}`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.7,
    });
  }
  for (const part of CATEGORY_BUNDLE.partCategories ?? []) {
    if (!part.slug || !isValidSlug(part.slug)) continue;
    entries.push({
      url: `${baseUrl}/parts/${part.slug}`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.7,
    });
  }
  for (const product of CATEGORY_BUNDLE.productCategories ?? []) {
    if (!product.slug || !isValidSlug(product.slug)) continue;
    entries.push({
      url: `${baseUrl}/products/${product.slug}`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.7,
    });
  }

  return entries;
}

function blogRoutes(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [];

  for (const post of BLOG_POSTS) {
    if (!post.slug || !isValidSlug(post.slug)) continue;
    entries.push({
      url: `${baseUrl}/blog/${post.slug}`,
      lastModified: new Date(post.updatedAt || post.publishedAt || Date.now()),
      changeFrequency: 'weekly',
      priority: 0.8,
    });
  }
  for (const category of BLOG_CATEGORIES) {
    if (!category.slug || !isValidSlug(category.slug)) continue;
    entries.push({
      url: `${baseUrl}/blog/category/${category.slug}`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.5,
    });
  }
  for (const tag of BLOG_TAGS) {
    if (!tag.slug || !isValidSlug(tag.slug)) continue;
    entries.push({
      url: `${baseUrl}/blog/tag/${tag.slug}`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.4,
    });
  }

  return entries;
}

/** Chunk 0: every non-product route, including country market variants. */
export function nonProductRoutes(): MetadataRoute.Sitemap {
  const hubs = [
    ...staticRoutes(),
    ...landingRoutes(),
    ...categoryRoutes(),
    ...brandRoutes(),
    ...taxonomyRoutes(),
    ...blogRoutes(),
  ];
  return [...hubs, ...countryVariants(hubs)];
}

/**
 * Chunks 1..N: product detail URLs (x-default + every market), 10,000 per
 * chunk. URLs are generated only for the requested slice, so each chunk costs
 * ~1 MB instead of materialising 2.3M entries at module load.
 */
export function productRoutes(id: number): MetadataRoute.Sitemap {
  const start = (id - 1) * PRODUCTS_PER_SITEMAP;
  const end = Math.min(start + PRODUCTS_PER_SITEMAP, PRODUCT_URL_COUNT);
  const entries: MetadataRoute.Sitemap = [];

  for (let index = start; index < end; index += 1) {
    const product = SITEMAP_PRODUCTS[Math.floor(index / VARIANTS_PER_PRODUCT)];
    if (!product) continue;
    const variant = index % VARIANTS_PER_PRODUCT;
    const path = `/products/${product.slug}`;
    const url = variant === 0 ? `${baseUrl}${path}` : `${baseUrl}/${COUNTRY_CODES[variant - 1]}${path}`;
    entries.push({
      url,
      lastModified: new Date(product.lastModified),
      changeFrequency: 'weekly',
      priority: variant === 0 ? 0.8 : 0.7,
    });
  }

  return entries;
}

/** Every URL for a given chunk id. */
export function routesForChunk(id: number): MetadataRoute.Sitemap {
  return id === 0 ? nonProductRoutes() : productRoutes(id);
}

/** Escapes the five XML entities so no value can break the document. */
function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Renders the sitemap index. An index document may contain `<sitemap>` entries
 * only — mixing `<url>` entries in makes it invalid XML.
 */
export function renderSitemapIndex(ids: number[], lastmod: string): string {
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...ids.map(
      (id) =>
        `  <sitemap><loc>${escapeXml(`${baseUrl}/sitemap/${id}.xml`)}</loc><lastmod>${escapeXml(lastmod)}</lastmod></sitemap>`,
    ),
    '</sitemapindex>',
  ].join('\n');
}


/** Returns an ISO date, or undefined when the value is missing or invalid. */
function toIsoDate(value: string | Date | undefined): string | undefined {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

/** Renders one `<urlset>` chunk with absolute `<loc>` values. */
export function renderUrlset(entries: MetadataRoute.Sitemap): string {
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
    '        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
    ...entries.flatMap((entry) => {
      const lastmod = toIsoDate(entry.lastModified) ?? new Date().toISOString();
      return [
        '  <url>',
        `    <loc>${escapeXml(entry.url)}</loc>`,
        `    <lastmod>${lastmod}</lastmod>`,
        `    <changefreq>${entry.changeFrequency ?? 'weekly'}</changefreq>`,
        `    <priority>${(entry.priority ?? 0.5).toFixed(2)}</priority>`,
        ...(entry.images ?? []).flatMap((src) => [
          '    <image:image>',
          `      <image:loc>${escapeXml(src)}</image:loc>`,
          '    </image:image>',
        ]),
        '  </url>',
      ];
    }),
    '</urlset>',
  ].join('\n');
}
