import type { Metadata } from 'next';
import Link from 'next/link';
import { seoMeta } from '@/lib/seo';
import { Package } from 'lucide-react';
import {
  CATALOG_PER_PAGE,
  filterCatalog,
  getBrandFacets,
  getBrands,
  getCatalogStats,
  getCategories,
  getCategoryFacets,
  getConditionFacets,
  getStockFacets,
  getTypeFacets,
  searchCatalog,
  toInt,
  toStr,
} from '@/lib/catalog-data';
import { toListingProducts } from '@/lib/catalog-view';
import CatalogHero from '@/components/catalog/CatalogHero';
import CatalogExplorer, {
  type ListingFacet,
  type ListingTile,
} from '@/components/catalog/CatalogExplorer';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { BreadcrumbJsonLd, ItemListJsonLd } from '@/components/seo/JsonLd';

interface CatalogPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

const SORT_VALUES = ['relevance', 'part', 'name', 'brand'];

export async function generateMetadata({
  searchParams,
}: CatalogPageProps): Promise<Metadata> {
  const params = await searchParams;
  const search = toStr(params.search);
  const model = toStr(params.model);
  const category = model || toStr(params.category);
  const brand = toStr(params.brand);
  const type = /^\d+$/.test(toStr(params.type)) ? toStr(params.type) : '';
  const condition = toStr(params.condition);
  const stock = toStr(params.stock);
  const page = toInt(params.page);

  const isFiltered = Boolean(search || category || brand || type || condition || stock);
  const stats = getCatalogStats();
  const canonical = !isFiltered && page > 1 ? `/products?page=${page}` : `/products`;
  const pageLabel = page > 1 ? ` – Page ${page}` : '';

  return seoMeta({
    title:
      page > 1
        ? `Gas Turbine Products${pageLabel}`
        : `Gas Turbine Products – ${stats.products.toLocaleString('en-US')}+ Part Numbers`,
    description: `Search ${stats.products.toLocaleString('en-US')} gas turbine, compressor, valve, control and instrumentation spare parts across ${stats.brands} brands. Filter by part number, NSN, CAGE, brand, category or condition and request a verified quote.`,
    path: canonical,
    keywords: [
      'gas turbine spare parts',
      'turbine parts by part number',
      'GE turbine parts',
      'Siemens turbine parts',
      'industrial spare parts',
      'NSN parts search',
      'CAGE code lookup',
    ],
    ogImage: '/images/categories/hot-gas-path.jpg',
    noIndex: isFiltered,
  });
}

export default async function CatalogPage({ searchParams }: CatalogPageProps) {
  const params = await searchParams;

  const search = toStr(params.search);
  const cage = toStr(params.cage);
  const model = toStr(params.model);
  const rawCategory = toStr(params.category);
  const category = model || rawCategory;
  const rawBrand = toStr(params.brand);
  const brand = rawBrand ? getBrands().find((item) => item.slug === rawBrand || item.name === rawBrand)?.slug ?? '' : '';
  const rawType = toStr(params.type);
  const type = /^\d+$/.test(rawType) ? rawType : '';
  const condition = toStr(params.condition);
  const stock = toStr(params.stock);
  const sort = SORT_VALUES.includes(toStr(params.sort)) ? toStr(params.sort) : 'relevance';
  const page = toInt(params.page);

  const effectiveSearch = search || cage;

  const categories = getCategories();
  const brands = getBrands();
  const stats = getCatalogStats();

  // Facet counts come from the current page scope (category/brand), not from
  // the text query, so checking one box never makes the others disappear.
  const scope = filterCatalog({ category, brand });

  const result = searchCatalog({
    search: effectiveSearch,
    category,
    brand,
    type,
    condition,
    stock,
    page,
    sort,
    limit: CATALOG_PER_PAGE,
  });

  const facets: ListingFacet[] = [
    {
      label: 'Brands',
      param: 'brand',
      options: getBrandFacets(scope),
      selected: brand ? [brand] : [],
      preview: 5,
    },
    {
      label: 'Categories',
      param: 'category',
      options: getCategoryFacets(scope),
      selected: category ? [category] : [],
      preview: 6,
    },
    {
      label: 'Part Types',
      param: 'type',
      options: getTypeFacets(scope),
      selected: type ? [type] : [],
      preview: 5,
    },
    {
      label: 'Condition',
      param: 'condition',
      options: getConditionFacets(scope),
      selected: condition ? [condition] : [],
      preview: 4,
    },
    {
      label: 'Availability',
      param: 'stock',
      options: getStockFacets(scope),
      selected: stock ? [stock] : [],
      preview: 4,
    },
  ];

  const tiles: ListingTile[] = categories.slice(0, 6).map((categoryItem) => ({
    slug: categoryItem.slug,
    name: categoryItem.short,
    count: categoryItem.count,
    href: `/categories/${categoryItem.slug}`,
    image: categoryItem.image,
  }));

  const products = toListingProducts(result.items);

  const fallbackBrand = effectiveSearch
    ? brands.find((item) =>
      effectiveSearch.toLowerCase().includes(item.name.toLowerCase()),
    )?.name
    : undefined;

  const filteredActive = Boolean(
    effectiveSearch || category || brand || type || condition || stock,
  );

  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: '/' },
          { name: 'Products', url: '/products' },
        ]}
      />
      {products.length > 0 && (
        <ItemListJsonLd
          pageTitle="Gas Turbine Products | AeroTurbineSpare"
          items={products.map((product) => ({
            name: `${product.partNumber} — ${product.title}`,
            url: `/products/${product.slug || product.id}`,
            description: `${product.title} by ${product.brand} — ${product.categoryName}`,
            image: product.image,
          }))}
        />
      )}

      <Header />

      <main id="main-content" className="flex-1">
        <CatalogHero
          breadcrumbs={[{ label: 'Products' }]}
          title={
            <>
              Find the Right Turbine Part.{' '}
              <span className="text-orange-light">Faster.</span>
            </>
          }
          description={
            <>
              Search {stats.products.toLocaleString('en-US')} gas turbine and industrial spare part
              numbers across {stats.brands} brands and {stats.categories} categories. Filter by
              part number, NSN, CAGE, condition and availability, then request a verified quote.
            </>
          }
          categories={categories.map((item) => ({
            slug: item.slug,
            name: item.name,
            short: item.short,
          }))}
          basePath="/products"
          searchDefault={search}
          categoryDefault={category}
        />

        {/* Browse by category */}
        <section className="border-b border-silver bg-white">
          <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-10">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-[1.4px] text-orange">
                  Browse by category
                </p>
                <h2 className="mt-1 text-2xl font-extrabold text-navy">
                  Explore our product range
                </h2>
              </div>
              <Link
                href="/categories"
                className="inline-flex items-center gap-2 rounded-lg border border-orange/30 px-4 py-2 text-xs font-bold text-orange transition hover:bg-orange/5"
              >
                View all {stats.categories} categories →
              </Link>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {categories.slice(0, 6).map((item) => (
                <Link
                  key={item.slug}
                  href={`/categories/${item.slug}`}
                  className="group flex min-h-[132px] flex-col rounded-xl border border-silver bg-white p-3 text-left transition hover:-translate-y-1 hover:border-orange/40 hover:shadow-lg"
                >
                  {/* Title: top left */}
                  <strong className="line-clamp-2 block text-xs font-bold leading-tight text-navy">
                    {item.name}
                  </strong>

                  {/* Icon: centred in the space between the title and the count */}
                  <span
                    aria-hidden="true"
                    className="flex flex-1 items-center justify-center py-2 text-orange"
                  >
                    <Package
                      className="h-9 w-9 transition-transform duration-300 group-hover:scale-110"
                      strokeWidth={1.4}
                    />
                  </span>

                  {/* Count: bottom left */}
                  <small className="block text-[10px] text-text-muted">
                    {item.count.toLocaleString('en-US')} {item.count === 1 ? 'part' : 'parts'}
                  </small>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <CatalogExplorer
          basePath="/products"
          entityName="All Parts"
          entityShort="the product range"
          overview="OEM, aftermarket and legacy gas turbine part numbers, verified against your requirement and quoted on request."
          overviewTitle="Products Overview"
          totalCount={stats.products}
          products={products}
          totalMatches={result.total}
          page={result.page}
          pageCount={result.totalPages}
          perPage={result.pageSize}
          facets={facets}
          tiles={tiles}
          search={effectiveSearch}
          sort={sort}
          resultsTitle={filteredActive ? 'Matching Parts' : 'All Products'}
          fallbackBrand={fallbackBrand}
        />

        {/* Internal links / SEO copy */}
        <section className="border-t border-silver bg-white">
          <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10">
            <div className="rounded-2xl border border-silver bg-bg p-6 md:p-8">
              <h2 className="text-xl font-extrabold text-navy">Browse parts by brand</h2>
              <ul className="mt-4 flex flex-wrap gap-2">
                {brands.map((item) => (
                  <li key={item.slug}>
                    <Link
                      href={`/brands/${item.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-silver bg-white px-3 py-1.5 text-[11px] font-semibold text-text transition hover:border-orange/40 hover:text-orange"
                    >
                      {item.name}
                      <span className="text-[10px] text-slate-400">
                        ({item.count.toLocaleString('en-US')})
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>

              <h2 className="mt-8 text-xl font-extrabold text-navy">Browse parts by category</h2>
              <ul className="mt-4 flex flex-wrap gap-2">
                {categories.map((item) => (
                  <li key={item.slug}>
                    <Link
                      href={`/categories/${item.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-silver bg-white px-3 py-1.5 text-[11px] font-semibold text-text transition hover:border-orange/40 hover:text-orange"
                    >
                      {item.name}
                      <span className="text-[10px] text-slate-400">
                        ({item.count.toLocaleString('en-US')})
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-silver pt-6 text-xs text-text-muted">
                <Link href="/part-numbers" className="font-bold text-orange hover:underline">
                  Browse the A–Z part number index →
                </Link>
                <Link href="/cross-reference" className="font-bold text-orange hover:underline">
                  Cross-reference a part number →
                </Link>
                <Link href="https://mail.google.com/mail/?view=cm&fs=1&to=sales@aeroturbinespare.com" target='_blank' className="font-bold text-orange hover:underline">
                  Request a quotation →
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
