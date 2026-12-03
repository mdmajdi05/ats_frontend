import categoriesJson from '@/data/categories/categories.json';

const API = (process.env.NEXT_PUBLIC_API_URL ?? 'https://localhost:5000/api').replace(/\/$/, '');

export interface NavCategory {
  id: string;
  slug: string;
  name: string;
  description?: string;
  manufacturer?: string;
  partCount?: number;
}

interface NavCategoryTree {
  partCategories: NavCategory[];
  productCategories: NavCategory[];
}

interface CategoriesBundle {
  partCategories: NavCategory[];
  productCategories: NavCategory[];
}

export async function getNavProductSlugs(): Promise<Array<{ slug: string }>> {
  try {
    const res = await fetch(`${API}/nav-categories`, { next: { revalidate: 3600 } });
    if (res.ok) {
      const json = await res.json();
      const tree: NavCategoryTree = json.data;
      if (tree?.productCategories?.length) {
        return tree.productCategories.map((c) => ({ slug: c.slug }));
      }
    }
  } catch {
    // fall through to bundled data
  }
  return (categoriesJson as CategoriesBundle).productCategories.map((c) => ({ slug: c.slug }));
}

export async function getProductCategory(slug: string): Promise<NavCategory | null> {
  try {
    const res = await fetch(`${API}/nav-categories`, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(5000),
    });
    if (res.ok) {
      const json = await res.json();
      const tree: NavCategoryTree = json.data;
      const match = tree?.productCategories?.find((c) => c.slug === slug);
      if (match) return match;
    }
  } catch {
    // fall through to bundled data
  }
  return (categoriesJson as CategoriesBundle).productCategories.find((c) => c.slug === slug) ?? null;
}
