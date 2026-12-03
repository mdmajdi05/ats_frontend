import { cache } from 'react';
import type { Product } from '@/types';
import productsJson from '@/data/products/products.json';

const API = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '');
const BUNDLED_PRODUCTS = productsJson as Product[];

export const getCatalogProduct = cache(async (id: string): Promise<Product | null> => {
  if (API) {
    try {
      const response = await fetch(`${API}/products/${encodeURIComponent(id)}`, {
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(5000),
      });

      if (response.ok) {
        const json = (await response.json()) as { data?: Product };
        if (json.data?.id === id) return json.data;
      }
    } catch {
      // Fall back to the bundled catalog when the API is unavailable.
    }
  }

  return BUNDLED_PRODUCTS.find((product) => product.id === id) ?? null;
});
