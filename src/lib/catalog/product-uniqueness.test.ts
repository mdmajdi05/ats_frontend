import { describe, expect, it } from 'vitest';
import { getAllProducts, getRelatedProducts } from '../catalog-data';
import { buildProductContent } from './product-content';

const products = getAllProducts();

describe('product detail content', () => {
  it('gives every product a unique meta description', () => {
    const seen = new Set<string>();
    for (const product of products) {
      const description = buildProductContent(product).metaDescription;
      expect(seen.has(description)).toBe(false);
      seen.add(description);
    }
    expect(seen.size).toBe(products.length);
  });

  it('gives every product a unique section signature', () => {
    const seen = new Set<string>();
    for (const product of products) {
      const signature = buildProductContent(product)
        .sections.map((section) => `${section.id}:${section.title}:${section.paragraphs[0]}`)
        .join('|');
      expect(seen.has(signature)).toBe(false);
      seen.add(signature);
    }
    expect(seen.size).toBe(products.length);
  });

  it('returns at least ten unique, non-self related products across every category', () => {
    const byCategory = new Map<string, (typeof products)[number][]>();
    for (const product of products) {
      const key = product.categorySlug || product.category;
      const list = byCategory.get(key) ?? [];
      list.push(product);
      byCategory.set(key, list);
    }

    const sample = new Set<(typeof products)[number]>();
    for (const list of byCategory.values()) {
      sample.add(list[0]);
      sample.add(list[Math.floor(list.length / 2)]);
      sample.add(list[list.length - 1]);
    }

    expect(sample.size).toBeGreaterThan(0);
    for (const product of sample) {
      const related = getRelatedProducts(product, 12);
      expect(related.length).toBeGreaterThanOrEqual(10);
      expect(new Set(related.map((item) => item.id)).size).toBe(related.length);
      expect(related.some((item) => item.id === product.id)).toBe(false);
    }
  });
});
