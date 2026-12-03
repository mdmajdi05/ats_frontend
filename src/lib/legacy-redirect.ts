import {
  getBrandBySlug,
  getCategoryBySlug,
  getProductById,
  getProductByPartNumber,
  getProductBySlug,
  slugify,
} from '@/lib/catalog-data';

/**
 * Resolves an old / unknown URL to the best current page.
 *
 * Returns a path (to 301 to) or `null` when the URL really is a 404.
 * Used by the catch-all routes so legacy part pages, old category URLs and
 * imported `.html` links keep their authority instead of dead-ending.
 */
export function resolveLegacyPath(segments: string[]): string | null {
  let raw = segments.join('/');
  try {
    raw = decodeURIComponent(raw);
  } catch {
    // keep the raw value when it is not valid percent-encoding
  }

  const clean = raw.replace(/^\/+/, '').trim();
  if (!clean) return null;

  const withoutExt = clean.replace(/\.html?$/i, '');
  const last = withoutExt.split('/').filter(Boolean).pop() || '';
  const slug = last.toLowerCase();
  const isHtml = /\.html?$/i.test(clean);

  // Product IDs (`/catalog/prod-01001`) and old direct part links.
  if (/^prod-\d+$/i.test(last)) {
    const product = getProductById(last);
    if (product) return `/products/${product.slug || product.id}`;
  }

  const byPart =
    getProductBySlug(slugify(last)) ??
    getProductBySlug(slugify(withoutExt)) ??
    getProductByPartNumber(last) ??
    getProductByPartNumber(withoutExt);
  if (byPart) return `/products/${byPart.slug || byPart.id}`;

  // Legacy search endpoint (handled by /search/route.ts on the canonical host).
  if (slug === 'search') return '/products';

  // Category / brand landing pages.
  const category = getCategoryBySlug(slug);
  if (category) return `/categories/${category.slug}`;

  const brand = getBrandBySlug(slug);
  if (brand) return `/brands/${brand.slug}`;

  // Legacy `.html` part pages: send them to a product range search for the
  // filename so the visitor (and crawler) still lands on relevant products.
  if (isHtml) {
    return last ? `/products?search=${encodeURIComponent(last)}` : '/products';
  }

  // Part-number-looking paths (letters + digits) → product range search.
  if (last.length >= 4 && /\d/.test(last)) {
    return `/products?search=${encodeURIComponent(last)}`;
  }

  return null;
}
