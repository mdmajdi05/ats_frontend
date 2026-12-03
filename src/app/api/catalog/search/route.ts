import { NextResponse } from 'next/server';
import {
  getBrands,
  getCategories,
  partTypeName,
  searchCatalog,
} from '@/lib/catalog-data';

export const dynamic = 'force-dynamic';

interface SearchResponse {
  query: string;
  products: Array<{
    id: string;
    slug: string;
    title: string;
    partNumber: string;
    brand: string;
    type: string;
  }>;
  brands: Array<{ slug: string; name: string; count: number }>;
  categories: Array<{ slug: string; name: string; count: number }>;
}

export async function GET(request: Request) {
  const query = (new URL(request.url).searchParams.get('q') || '')
    .replace(/\s+/g, ' ')
    .trim();

  if (query.length < 2) {
    return NextResponse.json<SearchResponse>(
      { query, products: [], brands: [], categories: [] },
      { headers: { 'Cache-Control': 'public, max-age=60' } },
    );
  }

  const needle = query.toLowerCase();
  const { items } = searchCatalog({ search: query, limit: 8 });

  const brands = getBrands()
    .filter((brand) => brand.name.toLowerCase().includes(needle) || brand.slug.includes(needle))
    .slice(0, 4)
    .map((brand) => ({ slug: brand.slug, name: brand.name, count: brand.count }));

  const categories = getCategories()
    .filter(
      (category) =>
        category.name.toLowerCase().includes(needle) ||
        category.slug.includes(needle),
    )
    .slice(0, 4)
    .map((category) => ({
      slug: category.slug,
      name: category.name,
      count: category.count,
    }));

  return NextResponse.json<SearchResponse>(
    {
      query,
      products: items.map((product) => ({
        id: product.id,
        slug: product.slug || product.id,
        title: product.shortDescription,
        partNumber: product.partNumber,
        brand: product.manufacturer,
        type: partTypeName(product.fsg),
      })),
      brands,
      categories,
    },
    { headers: { 'Cache-Control': 'public, max-age=60' } },
  );
}

export const runtime = 'nodejs';
