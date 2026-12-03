/**
 * Server-side product range helpers.
 *
 * Ye module bundled `products.json` (2,200 parts) aur `site-categories.json`
 * se ek consistent, filter-friendly product range banata hai. Sirf server
 * components ise import karte hain — client ko sirf chhota mapped payload
 * (listing products) bhejna chahiye.
 *
 * URL contract (sab pages same rakhte hain):
 *   ?search=   free text (part number, NSN, CAGE, description, brand)
 *   ?category= product category slug (lm2500, combustion, ...)
 *   ?brand=    brand slug (ge-aviation, siemens-energy, ...)
 *   ?type=     FSG code (28, 29, 31, 61, 66)
 *   ?condition=New | Used | Refurbished | Overhauled
 *   ?stock=    In Stock | On Order | Obsolete | Limited
 *   ?page=     1-based page number
 *   ?sort=     relevance | part | name | brand
 */

import productsJson from '@/data/products/products.json';
import siteCategoriesJson from '@/data/categories/site-categories.json';
import type { Product, ProductSpecifications } from '@/types';
import { getCategoryImage } from '@/lib/catalog/images';
import { brandSlugValue, buildProductSlug, slugifyCatalogValue } from '@/lib/catalog/slugs';

export const CATALOG_PER_PAGE = 24;

type RawProduct = Partial<Product> & {
  id: string;
  partNumber: string;
  manufacturer: string;
  category: string;
  updatedAt?: string;
};

/** Fill the optional fields on imported AGO rows once, at module load. */
function normalizeProduct(raw: RawProduct): Product {
  const manufacturer = raw.manufacturer || 'Various';
  const partNumber = raw.partNumber;
  const category = raw.categorySlug || raw.category || 'turbine-parts';
  return {
    ...raw,
    nsn: raw.nsn || '',
    cage: raw.cage || '',
    partNumber,
    manufacturer,
    category,
    condition: raw.condition || 'New',
    stockStatus: raw.stockStatus || 'On Order',
    quantityAvailable: raw.quantityAvailable ?? 0,
    unitPrice: raw.unitPrice ?? 0,
    currency: raw.currency || 'USD',
    fsc: raw.fsc || '',
    fsg: raw.fsg || '28',
    description: raw.description || raw.shortDescription || partNumber,
    shortDescription: raw.shortDescription || raw.partNumber,
    crossReferences: raw.crossReferences || [],
    specifications: (raw.specifications || {}) as ProductSpecifications,
    tags: raw.tags || [],
    createdAt: raw.createdAt || raw.updatedAt || '2026-01-01T00:00:00.000Z',
    updatedAt: raw.updatedAt || '2026-01-01T00:00:00.000Z',
    slug: raw.slug || buildProductSlug(manufacturer, partNumber),
    categorySlug: category,
    typeSlug: raw.typeSlug || 'general',
    type: raw.type || 'Gas Turbine Parts',
    displayTitle: raw.displayTitle || raw.shortDescription || partNumber,
    aliases: raw.aliases || [],
    keywords: raw.keywords || '',
    recordDescription: raw.recordDescription || raw.description || '',
  };
}

const ALL_PRODUCTS: Product[] = (productsJson as RawProduct[]).map(normalizeProduct);
const PRODUCT_BY_SLUG = new Map(ALL_PRODUCTS.map((product) => [product.slug, product]));
const PRODUCT_BY_ID = new Map(ALL_PRODUCTS.map((product) => [product.id, product]));
const PRODUCT_BY_PART = new Map(
  ALL_PRODUCTS.map((product) => [slugifyCatalogValue(product.partNumber), product]),
);

/** Grouped indexes keep product-page related links fast on a 55k-row range. */
const PRODUCTS_BY_CATEGORY = new Map<string, Product[]>();
const PRODUCTS_BY_BRAND = new Map<string, Product[]>();
const PRODUCTS_BY_CATEGORY_TYPE = new Map<string, Product[]>();
const PRODUCTS_BY_BRAND_CATEGORY = new Map<string, Product[]>();

function pushToIndex(index: Map<string, Product[]>, key: string, product: Product) {
  const list = index.get(key);
  if (list) list.push(product);
  else index.set(key, [product]);
}

for (const product of ALL_PRODUCTS) {
  const category = product.categorySlug || product.category;
  const brand = brandSlugValue(product.manufacturer);
  const type = product.typeSlug || 'general';
  pushToIndex(PRODUCTS_BY_CATEGORY, category, product);
  pushToIndex(PRODUCTS_BY_BRAND, brand, product);
  pushToIndex(PRODUCTS_BY_CATEGORY_TYPE, `${category}|${type}`, product);
  pushToIndex(PRODUCTS_BY_BRAND_CATEGORY, `${brand}|${category}`, product);
}

/* ─────────────────────────────────────────────────────────────
   Slugs
   ───────────────────────────────────────────────────────────── */

/** AGO slug rule: NFKD fold, lowercase, non-alphanumerics → `-`, trim ends. */
export function slugify(value: string): string {
  return slugifyCatalogValue(value);
}

export function brandSlug(name: string): string {
  return brandSlugValue(name);
}

/* ─────────────────────────────────────────────────────────────
   Categories
   ───────────────────────────────────────────────────────────── */

interface SiteCategory {
  id: string;
  name: string;
  slug: string;
  group: string;
  description: string;
  partCount: number;
  image: string;
  icon: string;
  features?: string[];
}



const SITE_CATEGORIES = siteCategoriesJson as unknown as SiteCategory[];
const SITE_CATEGORY_MAP = new Map(SITE_CATEGORIES.map((c) => [c.slug, c]));

const EXTRA_CATEGORIES: Record<string, SiteCategory> = {
  'lm-series': {
    id: 'cat-lm-series',
    name: 'LM Series Gas Turbine Parts',
    slug: 'lm-series',
    group: 'Aero-Derivative Gas Turbines',
    description:
      'Cross-platform GE LM series components covering LM2500, LM6000, LM9000, LMS100, LM500 and LM1600 gas turbines.',
    partCount: 0,
    image: '/images/categories/aero-derivative.jpg',
    icon: 'plane',
  },
  accessories: {
    id: 'cat-accessories',
    name: 'Turbine Accessories',
    slug: 'accessories',
    group: 'Rotating & Support Components',
    description:
      'Support accessories including oil coolers, filters, gaskets, couplings and auxiliary hardware for gas turbine packages.',
    partCount: 0,
    image: '/images/categories/power-auxiliary.jpg',
    icon: 'package',
  },
};

const CATEGORY_SHORT: Record<string, string> = {
  lm2500: 'LM2500',
  lm6000: 'LM6000',
  lm9000: 'LM9000',
  lms100: 'LMS100',
  lm500: 'LM500',
  lm1600: 'LM1600',
  'lm-series': 'LM Series',
  'ge-frame-5-6-7-9': 'GE Frame 5/6/7/9',
  siemens: 'Siemens',
  alstom: 'Alstom',
  ansaldo: 'Ansaldo',
  'solar-turbines': 'Solar Turbines',
  'bently-nevada': 'Bently Nevada',
  'ge-modules': 'GE Modules',
  'hot-stock': 'Hot Stock',
  'blades-nozzles': 'Blades & Nozzles',
  combustion: 'Combustion',
  'fuel-systems': 'Fuel Systems',
  'control-systems': 'Control Systems',
  'bearings-seals': 'Bearings & Seals',
  sensors: 'Sensors',
  accessories: 'Accessories',
  'turbine-parts': 'Turbine Parts',
  'compressor-parts': 'Compressors & Pumps',
  'valves-actuators': 'Valves & Actuators',
  'automation-controls': 'Automation & Controls',
  instrumentation: 'Instrumentation',
  'electrical-motors': 'Electrical & Motors',
  'mechanical-transmission-bearings': 'Mechanical & Bearings',
  'seals-filters': 'Seals & Filters',
  'piping-fittings': 'Piping & Fittings',
};

export interface CategorySummary {
  slug: string;
  name: string;
  short: string;
  group: string;
  description: string;
  image: string;
  icon: string;
  /** Category-specific sub-topics (from the site taxonomy, when present). */
  features: string[];
  /** Live count from the bundled product range. */
  count: number;
}

function toCategorySummary(slug: string, count: number): CategorySummary {
  const site = SITE_CATEGORY_MAP.get(slug) ?? EXTRA_CATEGORIES[slug];
  return {
    slug,
    name: site?.name ?? slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
    short: CATEGORY_SHORT[slug] ?? site?.name ?? slug,
    group: site?.group ?? 'Turbine Components',
    description: site?.description ?? `Gas turbine ${slug.replace(/-/g, ' ')} parts available on request.`,
    image: site?.image || getCategoryImage(slug),
    icon: site?.icon || 'package',
    features: site?.features ?? [],
    count,
  };
}

const CATEGORY_COUNTS = (() => {
  const map = new Map<string, number>();
  for (const product of ALL_PRODUCTS) {
    map.set(product.category, (map.get(product.category) ?? 0) + 1);
  }
  return map;
})();

/** Categories that actually contain product range products, biggest first. */
export function getCategories(): CategorySummary[] {
  return [...CATEGORY_COUNTS.entries()]
    .map(([slug, count]) => toCategorySummary(slug, count))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

/** Every known category (including zero-product site categories). */
export function getAllCategories(): CategorySummary[] {
  const seen = new Set<string>();
  const result: CategorySummary[] = [];
  for (const category of SITE_CATEGORIES) {
    if (seen.has(category.slug)) continue;
    seen.add(category.slug);
    result.push(toCategorySummary(category.slug, CATEGORY_COUNTS.get(category.slug) ?? 0));
  }
  for (const [slug] of Object.entries(EXTRA_CATEGORIES)) {
    if (seen.has(slug)) continue;
    seen.add(slug);
    result.push(toCategorySummary(slug, CATEGORY_COUNTS.get(slug) ?? 0));
  }
  for (const [slug, count] of CATEGORY_COUNTS.entries()) {
    if (seen.has(slug)) continue;
    result.push(toCategorySummary(slug, count));
  }
  return result;
}

export function getCategoryBySlug(slug: string): CategorySummary | undefined {
  return getAllCategories().find((category) => category.slug === slug);
}

/* ─────────────────────────────────────────────────────────────
   Brands (manufacturers)
   ───────────────────────────────────────────────────────────── */

export interface BrandSummary {
  slug: string;
  name: string;
  count: number;
  logo?: string;
}

const BRAND_LOGOS: Record<string, string> = {
  'ge-aviation': '/images/brands/ge.png',
  'ge-power': '/images/brands/ge.png',
  'ge-power-services': '/images/brands/ge.png',
  'ge-digital-ge-vernova': '/images/brands/ge.png',
  'siemens-energy': '/images/brands/siemens.png',
  'rolls-royce': '/images/brands/rolls-royce.png',
};

const BRAND_COUNTS = (() => {
  const map = new Map<string, number>();
  for (const product of ALL_PRODUCTS) {
    map.set(product.manufacturer, (map.get(product.manufacturer) ?? 0) + 1);
  }
  return map;
})();

export function getBrands(): BrandSummary[] {
  return [...BRAND_COUNTS.entries()]
    .map(([name, count]) => ({
      slug: brandSlug(name),
      name,
      count,
      logo: BRAND_LOGOS[brandSlug(name)],
    }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

export function getBrandBySlug(slug: string): BrandSummary | undefined {
  return getBrands().find((brand) => brand.slug === slug);
}

/* ─────────────────────────────────────────────────────────────
   Part types (FSG)
   ───────────────────────────────────────────────────────────── */

const FSG_NAMES: Record<string, string> = {
  '16': 'Aerospace Components',
  '28': 'Turbines & Turbine Components',
  '29': 'Engine Accessories',
  '31': 'Bearings',
  '53': 'Hardware & Fasteners',
  '61': 'Electric Wire & Power',
  '66': 'Instruments & Sensors',
};

export interface PartTypeSummary {
  value: string;
  name: string;
  count: number;
}

export function getPartTypes(): PartTypeSummary[] {
  const map = new Map<string, number>();
  for (const product of ALL_PRODUCTS) {
    if (!product.fsg) continue;
    map.set(product.fsg, (map.get(product.fsg) ?? 0) + 1);
  }
  return [...map.entries()]
    .map(([value, count]) => ({ value, name: FSG_NAMES[value] ?? `FSG ${value}`, count }))
    .sort((a, b) => b.count - a.count);
}

export function partTypeName(code: string): string {
  return FSG_NAMES[code] ?? `FSG ${code}`;
}

/* ─────────────────────────────────────────────────────────────
   Facets
   ───────────────────────────────────────────────────────────── */

export interface FacetOption {
  value: string;
  label: string;
  count: number;
}

export function getBrandFacets(products: Product[]): FacetOption[] {
  const map = new Map<string, { name: string; count: number }>();
  for (const product of products) {
    const slug = brandSlug(product.manufacturer);
    const current = map.get(slug);
    map.set(slug, { name: product.manufacturer, count: (current?.count ?? 0) + 1 });
  }
  return [...map.entries()]
    .map(([value, { name, count }]) => ({ value, label: name, count }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
}

export function getCategoryFacets(products: Product[]): FacetOption[] {
  const map = new Map<string, number>();
  for (const product of products) {
    map.set(product.category, (map.get(product.category) ?? 0) + 1);
  }
  return [...map.entries()]
    .map(([value, count]) => ({
      value,
      label: toCategorySummary(value, count).name,
      count,
    }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
}

export function getTypeFacets(products: Product[]): FacetOption[] {
  const map = new Map<string, number>();
  for (const product of products) {
    if (!product.fsg) continue;
    map.set(product.fsg, (map.get(product.fsg) ?? 0) + 1);
  }
  return [...map.entries()]
    .map(([value, count]) => ({ value, label: partTypeName(value), count }))
    .sort((a, b) => b.count - a.count);
}

export function getConditionFacets(products: Product[]): FacetOption[] {
  const map = new Map<string, number>();
  for (const product of products) {
    map.set(product.condition, (map.get(product.condition) ?? 0) + 1);
  }
  return [...map.entries()]
    .map(([value, count]) => ({ value, label: value, count }))
    .sort((a, b) => b.count - a.count);
}

export function getStockFacets(products: Product[]): FacetOption[] {
  const map = new Map<string, number>();
  for (const product of products) {
    map.set(product.stockStatus, (map.get(product.stockStatus) ?? 0) + 1);
  }
  return [...map.entries()]
    .map(([value, count]) => ({ value, label: value, count }))
    .sort((a, b) => b.count - a.count);
}

/* ─────────────────────────────────────────────────────────────
   Search + filter
   ───────────────────────────────────────────────────────────── */

export interface CatalogQuery {
  search?: string;
  category?: string | string[];
  brand?: string | string[];
  type?: string | string[];
  condition?: string | string[];
  stock?: string | string[];
  page?: number;
  limit?: number;
  sort?: string;
}

export interface CatalogResult {
  items: Product[];
  total: number;
  page: number;
  totalPages: number;
  pageSize: number;
}

const CATEGORY_NAME_BY_SLUG = new Map(
  getAllCategories().map((category) => [category.slug, category.name]),
);

const SEARCH_HAYSTACK = new Map<string, string>(
  ALL_PRODUCTS.map((product) => [
    product.id,
    [
      product.partNumber,
      product.slug,
      product.nsn,
      product.cage,
      product.shortDescription,
      product.displayTitle,
      product.description,
      product.manufacturer,
      product.condition,
      product.stockStatus,
      product.category,
      CATEGORY_NAME_BY_SLUG.get(product.category) ?? '',
      product.type,
      product.fsg,
      product.fsc,
      ...(product.tags ?? []),
      ...(product.crossReferences ?? []),
      ...(product.aliases ?? []),
      product.keywords || '',
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase(),
  ]),
);

function haystack(product: Product): string {
  return SEARCH_HAYSTACK.get(product.id) ?? product.partNumber.toLowerCase();
}

function relevanceScore(product: Product, query: string): number {
  const needle = query.toLowerCase();
  const part = product.partNumber.toLowerCase();
  if (part === needle) return 0;
  if (part.startsWith(needle)) return 1;
  if (part.includes(needle)) return 2;
  if (product.nsn.toLowerCase().includes(needle)) return 3;
  if (product.cage.toLowerCase().includes(needle)) return 4;
  if (product.shortDescription.toLowerCase().includes(needle)) return 5;
  if (product.manufacturer.toLowerCase().includes(needle)) return 6;
  return 7;
}

/** Applies the base scope (category/brand/type/condition/stock) without paging. */
export function filterCatalog(query: CatalogQuery): Product[] {
  const search = (query.search ?? '').trim().toLowerCase();
  const tokens = search.split(/\s+/).filter(Boolean);
  const asList = (value?: string | string[]): string[] =>
    !value ? [] : Array.isArray(value) ? value.filter(Boolean) : [value];
  const categoryList = asList(query.category);
  const brandList = asList(query.brand);
  const typeList = asList(query.type);
  const conditionList = asList(query.condition);
  const stockList = asList(query.stock);

  let items = ALL_PRODUCTS;

  if (categoryList.length > 0) {
    const wanted = new Set(categoryList);
    items = items.filter((product) => wanted.has(product.category));
  }
  if (brandList.length > 0) {
    const wanted = new Set(brandList);
    items = items.filter((product) => wanted.has(brandSlug(product.manufacturer)));
  }
  if (typeList.length > 0) {
    const wanted = new Set(typeList);
    items = items.filter((product) => wanted.has(product.fsg));
  }
  if (conditionList.length > 0) {
    const wanted = new Set(conditionList);
    items = items.filter((product) => wanted.has(product.condition));
  }
  if (stockList.length > 0) {
    const wanted = new Set(stockList);
    items = items.filter((product) => wanted.has(product.stockStatus));
  }
  if (tokens.length > 0) {
    items = items.filter((product) => {
      const hay = haystack(product);
      return tokens.every((token) => hay.includes(token));
    });
  }

  const sort = query.sort || 'relevance';
  if (sort === 'part') {
    items = [...items].sort((a, b) => a.partNumber.localeCompare(b.partNumber));
  } else if (sort === 'name') {
    items = [...items].sort(
      (a, b) =>
        a.shortDescription.localeCompare(b.shortDescription) ||
        a.partNumber.localeCompare(b.partNumber),
    );
  } else if (sort === 'brand') {
    items = [...items].sort(
      (a, b) =>
        a.manufacturer.localeCompare(b.manufacturer) ||
        a.partNumber.localeCompare(b.partNumber),
    );
  } else if (tokens.length > 0) {
    items = [...items].sort(
      (a, b) =>
        relevanceScore(a, search) - relevanceScore(b, search) ||
        a.partNumber.localeCompare(b.partNumber),
    );
  }

  return items;
}

export function searchCatalog(query: CatalogQuery = {}): CatalogResult {
  const filtered = filterCatalog(query);
  const limit = Math.max(1, Math.min(query.limit ?? CATALOG_PER_PAGE, 100));
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const page = Math.max(1, Math.min(query.page ?? 1, totalPages));
  const start = (page - 1) * limit;

  return {
    items: filtered.slice(start, start + limit),
    total,
    page,
    totalPages,
    pageSize: limit,
  };
}

/* ─────────────────────────────────────────────────────────────
   Single product + A–Z index
   ───────────────────────────────────────────────────────────── */

export function getProductById(id: string): Product | undefined {
  return PRODUCT_BY_ID.get(id);
}

export function getProductByPartNumber(partNumber: string): Product | undefined {
  return PRODUCT_BY_PART.get(slugifyCatalogValue(partNumber));
}

/** Canonical AGO-style product lookup (`ge-g61b06`, `siemens-1-105-…`). */
export function getProductBySlug(slug: string): Product | undefined {
  return PRODUCT_BY_SLUG.get(slug);
}

export function getAllProducts(): readonly Product[] {
  return ALL_PRODUCTS;
}

export function getProductsByCategory(slug: string): Product[] {
  return ALL_PRODUCTS.filter(
    (product) => product.category === slug || product.categorySlug === slug,
  );
}

export function getProductsByBrand(slug: string): Product[] {
  const needle = brandSlug(slug);
  return ALL_PRODUCTS.filter((product) => brandSlug(product.manufacturer) === needle);
}

export function getProductsByType(categorySlug: string, typeSlug: string): Product[] {
  return ALL_PRODUCTS.filter(
    (product) =>
      (product.category === categorySlug || product.categorySlug === categorySlug) &&
      product.typeSlug === typeSlug,
  );
}

function hashString(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function sharedPrefixLength(a: string, b: string): number {
  const left = a.toUpperCase();
  const right = b.toUpperCase();
  let count = 0;
  while (count < left.length && count < right.length && left[count] === right[count]) {
    count += 1;
  }
  return count;
}

const RELATED_CACHE = new Map<string, Product[]>();

/**
 * Deterministic related-product set. Preference order:
 * same brand + category + type → same brand + category → same category + type →
 * same category → same brand → full range. Each page gets a stable, part-number
 * aware selection and always reaches ten or more genuine product links.
 */
export function getRelatedProducts(product: Product, limit = 12): Product[] {
  const cacheKey = `${product.slug || product.id}:${limit}`;
  const cached = RELATED_CACHE.get(cacheKey);
  if (cached) return cached;

  const category = product.categorySlug || product.category;
  const brand = brandSlugValue(product.manufacturer);
  const type = product.typeSlug || 'general';
  const candidates = new Map<
    string,
    { product: Product; score: number }
  >();

  const addPool = (pool: Product[] | undefined, tier: number) => {
    if (!pool) return;
    for (const item of pool) {
      if (item.id === product.id || candidates.has(item.id)) continue;
      const prefix = sharedPrefixLength(item.partNumber, product.partNumber);
      const lengthGap = Math.abs(item.partNumber.length - product.partNumber.length);
      const stableNoise = hashString(item.slug || item.id) % 1000;
      candidates.set(item.id, {
        product: item,
        score: tier * 1_000_000 - prefix * 1000 + lengthGap * 10 + stableNoise,
      });
    }
  };

  addPool(
    PRODUCTS_BY_BRAND_CATEGORY.get(`${brand}|${category}`)?.filter(
      (item) => (item.typeSlug || 'general') === type,
    ),
    0,
  );
  addPool(PRODUCTS_BY_BRAND_CATEGORY.get(`${brand}|${category}`), 1);
  addPool(PRODUCTS_BY_CATEGORY_TYPE.get(`${category}|${type}`), 2);
  addPool(PRODUCTS_BY_CATEGORY.get(category), 3);
  addPool(PRODUCTS_BY_BRAND.get(brand), 4);
  addPool(ALL_PRODUCTS, 5);

  const related = [...candidates.values()]
    .sort((a, b) => a.score - b.score)
    .slice(0, limit)
    .map((entry) => entry.product);

  if (RELATED_CACHE.size > 5000) RELATED_CACHE.clear();
  RELATED_CACHE.set(cacheKey, related);
  return related;
}

export interface PartIndexGroup {
  key: string;
  products: Product[];
}

/** A–Z (and 0–9) index, ordered for the part-number landing page. */
export function getPartIndex(): PartIndexGroup[] {
  const map = new Map<string, Product[]>();
  for (const product of ALL_PRODUCTS) {
    const first = product.partNumber.trim().charAt(0).toUpperCase();
    const key = /[A-Z]/.test(first) ? first : '0–9';
    const list = map.get(key) ?? [];
    list.push(product);
    map.set(key, list);
  }
  return [...map.entries()]
    .sort(([a], [b]) => (a === '0–9' ? 1 : b === '0–9' ? -1 : a.localeCompare(b)))
    .map(([key, products]) => ({
      key,
      products: [...products].sort((a, b) => a.partNumber.localeCompare(b.partNumber)),
    }));
}

export function getCatalogStats() {
  return {
    products: ALL_PRODUCTS.length,
    brands: getBrands().length,
    categories: getCategories().length,
    partTypes: getPartTypes().length,
  };
}

/* ─────────────────────────────────────────────────────────────
   Query-string helpers (shared by server pages)
   ───────────────────────────────────────────────────────────── */

export function toArray(value: string | string[] | undefined): string[] {
  if (!value) return [];
  return (Array.isArray(value) ? value : [value]).filter(Boolean);
}

export function toInt(value: string | string[] | undefined, fallback = 1): number {
  const raw = Array.isArray(value) ? value[0] : value;
  const parsed = parseInt(raw ?? '', 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export function toStr(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value ?? '').trim();
}
