/**
 * Canonical AGO-style slug helpers.
 *
 * Every product, part, category and brand URL uses the same normalization:
 * NFKD fold → lowercase → non-alphanumerics to `-` → trim leading/trailing `-`.
 * Keeping this in one module prevents `/ge-g61b06` and `/ge_g61b06` style
 * duplicates from ever reaching the sitemap.
 */

export function slugifyCatalogValue(value: string): string {
  return String(value || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** `{brand}-{part}` — e.g. GE + G61B06 → `ge-g61b06`. */
export function buildProductSlug(brand: string, part: string): string {
  return slugifyCatalogValue(`${brand || 'Various'}-${part || 'part'}`);
}

export function brandSlugValue(name: string): string {
  return slugifyCatalogValue(name || 'various') || 'various';
}

export function categorySlugValue(name: string): string {
  return slugifyCatalogValue(name || 'turbine-parts') || 'turbine-parts';
}
