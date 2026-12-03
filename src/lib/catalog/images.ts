import type { Product } from '@/types';

/**
 * Related, category-specific imagery. There is deliberately no single global
 * fallback here: every category and brand resolves to imagery that describes
 * the actual product family, which also keeps share/OG previews distinct.
 */

const CATEGORY_IMAGES: Record<string, string> = {
  'turbine-parts': '/images/categories/hot-gas-path.jpg',
  'compressor-parts': '/images/part-turbofan.jpg',
  'valves-actuators': '/images/categories/fuel-systems.jpg',
  'automation-controls': '/images/categories/control-systems.jpg',
  instrumentation: '/images/categories/sensors.jpg',
  'electrical-motors': '/images/categories/generator.jpg',
  'mechanical-transmission-bearings': '/images/categories/bearings.jpg',
  'seals-filters': '/images/categories/lube-oil.jpg',
  'piping-fittings': '/images/categories/air-inlet.jpg',
};

/** A second related image per category, used to vary product cards and OG tags. */
const CATEGORY_ALT_IMAGES: Record<string, string> = {
  'turbine-parts': '/images/categories/blades.jpg',
  'compressor-parts': '/images/categories/rotating-support.jpg',
  'valves-actuators': '/images/categories/control-monitoring.jpg',
  'automation-controls': '/images/part-controls.jpg',
  instrumentation: '/images/part-controls.jpg',
  'electrical-motors': '/images/categories/power-auxiliary.jpg',
  'mechanical-transmission-bearings': '/images/categories/rotating-support.jpg',
  'seals-filters': '/images/categories/fuel-systems.jpg',
  'piping-fittings': '/images/categories/air-inlet.jpg',
};

const BRAND_IMAGES: Record<string, string> = {
  ge: '/images/categories/ge-frame.jpg',
  'ge-aviation': '/images/categories/ge-modules.jpg',
  siemens: '/images/categories/siemens.jpg',
  'siemens-energy': '/images/categories/siemens.jpg',
  alstom: '/images/categories/alstom.jpg',
  ansaldo: '/images/categories/ansaldo.jpg',
  'rolls-royce': '/images/categories/rolls-royce.jpg',
  'pratt-whitney': '/images/categories/aero-derivative.jpg',
  solar: '/images/categories/solar.jpg',
  'solar-turbines': '/images/categories/solar.jpg',
  honeywell: '/images/categories/control-systems.jpg',
  'bently-nevada': '/images/categories/bently-nevada.jpg',
  woodward: '/images/categories/control-systems.jpg',
  abb: '/images/categories/control-systems.jpg',
};

const DEFAULT_IMAGE = '/images/categories/hot-gas-path.jpg';

export function getCategoryImage(slug: string): string {
  return CATEGORY_IMAGES[slug] || CATEGORY_ALT_IMAGES[slug] || DEFAULT_IMAGE;
}

export function getCategoryAltImage(slug: string): string {
  return CATEGORY_ALT_IMAGES[slug] || CATEGORY_IMAGES[slug] || DEFAULT_IMAGE;
}

export function getBrandImage(slug: string): string {
  return BRAND_IMAGES[slug] || getCategoryImage(slug);
}

function hash(value: string): number {
  let h = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Deterministic product imagery from the product's own category/brand context. */
export function getProductImage(product: Product): string {
  if (product.imageUrl) return product.imageUrl;

  const category = product.categorySlug || product.category || '';
  const brand = product.manufacturer || '';
  const brandImage = getBrandImage(brand.toLowerCase().replace(/[^a-z0-9]+/g, '-'));
  const primary = getCategoryImage(category);

  // Known brand images are logos; use them for brand pages but keep product
  // imagery on photographic assets unless the brand has a photographic map.
  const useBrandPhoto = Object.prototype.hasOwnProperty.call(BRAND_IMAGES, brand.toLowerCase().replace(/[^a-z0-9]+/g, '-'));
  const pool = [primary, getCategoryAltImage(category), '/images/part-engine-1.jpg', '/images/part-engine-2.jpg'];
  const index = hash(`${brand}-${product.partNumber}`) % pool.length;
  return useBrandPhoto && index % 3 === 0 ? brandImage : pool[index];
}

export function getProductGallery(product: Product): string[] {
  const primary = getProductImage(product);
  const category = product.categorySlug || product.category || '';
  const related = [primary, getCategoryImage(category), getCategoryAltImage(category)];
  return Array.from(new Set(related));
}
