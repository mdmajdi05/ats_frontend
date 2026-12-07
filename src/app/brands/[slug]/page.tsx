import { cache } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { seoMeta } from '@/lib/seo';
import {
  CATALOG_PER_PAGE,
  brandSlug,
  filterCatalog,
  getBrandBySlug,
  getCategories,
  getCategoryFacets,
  getConditionFacets,
  getStockFacets,
  getTypeFacets,
  searchCatalog,
  toArray,
  toInt,
  toStr,
} from '@/lib/catalog-data';
import { toListingProducts } from '@/lib/catalog-view';
import { buildBrandProfile } from '@/lib/entity-profile';
import { buildBrandFaqs, buildBrandOverview, fmt } from '@/lib/geo-content';
import CatalogHero from '@/components/catalog/CatalogHero';
import CatalogExplorer, {
  type ListingFacet,
  type ListingTile,
} from '@/components/catalog/CatalogExplorer';
import EntityDeepDive from '@/components/catalog/EntityDeepDive';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { BreadcrumbJsonLd, ItemListJsonLd } from '@/components/seo/JsonLd';
import { CollectionPageJsonLd, FaqJsonLd } from '@/components/seo/StructuredData';
import FaqSection from '@/components/seo/FaqSection';

interface BrandPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

const SORT_VALUES = ['relevance', 'part', 'name', 'brand'];

/** Request-scoped memo: generateMetadata and the page share one filterCatalog call. */
const getBrandProducts = cache((slug: string) => filterCatalog({ brand: slug }));

/**
 * The catalog is static data, so "brands sharing categories" never changes between
 * requests. This loop touches every category, so compute it once per brand per
 * server process. Move it into lib/catalog-data.ts if you prefer.
 */
const relatedBrandsCache = new Map<string, { name: string; slug: string; count: number }[]>();

function getRelatedBrands(brandName: string, slug: string, categorySlugs: string[]) {
  const cached = relatedBrandsCache.get(slug);
  if (cached) return cached;

  const counts = new Map<string, number>();
  for (const categorySlug of categorySlugs) {
    for (const product of filterCatalog({ category: categorySlug })) {
      if (product.manufacturer === brandName) continue;
      counts.set(product.manufacturer, (counts.get(product.manufacturer) ?? 0) + 1);
    }
  }
  const result = [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 12)
    .map(([name, count]) => ({ name, slug: brandSlug(name), count }));

  relatedBrandsCache.set(slug, result);
  return result;
}

/** True when the URL is a filtered, searched or re-sorted view (these are noindex). */
function hasActiveFilters(query: Record<string, string | string[] | undefined>) {
  const sort = toStr(query.sort);
  return Boolean(
    toStr(query.search) ||
      toArray(query.category).length ||
      toArray(query.type).length ||
      toArray(query.condition).length ||
      toArray(query.stock).length ||
      (sort && sort !== 'relevance'),
  );
}

export async function generateMetadata({
  params,
  searchParams,
}: BrandPageProps): Promise<Metadata> {
  const { slug } = await params;
  const query = await searchParams;
  const brand = getBrandBySlug(slug);
  if (!brand) {
    return seoMeta({
      title: 'Brand Not Found',
      description: 'The requested manufacturer could not be found.',
      path: `/brands/${slug}`,
      noIndex: true,
    });
  }

  const brandProducts = getBrandProducts(brand.slug);
  const allCategories = getCategories();
  const categoryNames = [
    ...new Set(
      brandProducts.map(
        (product) =>
          allCategories.find((category) => category.slug === product.category)?.name ??
          product.category,
      ),
    ),
  ].slice(0, 4);

  const isFiltered = hasActiveFilters(query);
  const pageCount = Math.max(1, Math.ceil(brandProducts.length / CATALOG_PER_PAGE));
  const page = Math.min(toInt(query.page), pageCount);
  const pageLabel = page > 1 ? ` – Page ${page} of ${pageCount}` : '';

  return seoMeta({
    title:
      page > 1
        ? `${brand.name} Parts${pageLabel}`
        : `${brand.name} Parts – ${brandProducts.length.toLocaleString('en-US')} Part Numbers`,
    description: `Source ${brand.name} gas turbine and industrial spare parts. Browse ${brandProducts.length.toLocaleString('en-US')} ${brand.name} part numbers across ${categoryNames.join(', ') || 'turbine components'}, with condition options and worldwide quote-based supply.${pageLabel}`,
    path:
      isFiltered || page <= 1
        ? `/brands/${brand.slug}`
        : `/brands/${brand.slug}?page=${page}`,
    noIndex: isFiltered,
    keywords: [
      `${brand.name} spare parts`,
      `${brand.name} parts`,
      `${brand.name} gas turbine parts`,
      `${brand.name} replacement parts`,
      ...categoryNames.map((name) => `${brand.name} ${name}`),
    ],
    ogImage: brand.logo || '/images/categories/rotating-support.jpg',
  });
}

export default async function BrandPage({ params, searchParams }: BrandPageProps) {
  const { slug } = await params;
  const query = await searchParams;
  const brand = getBrandBySlug(slug);
  if (!brand) notFound();

  const search = toStr(query.search);
  const selectedCategories = toArray(query.category);
  const selectedTypes = toArray(query.type);
  const selectedConditions = toArray(query.condition);
  const selectedStocks = toArray(query.stock);
  const sort = SORT_VALUES.includes(toStr(query.sort)) ? toStr(query.sort) : 'relevance';
  const page = toInt(query.page);

  const allBrandProducts = getBrandProducts(brand.slug);

  const result = searchCatalog({
    search,
    brand: brand.slug,
    category: selectedCategories,
    type: selectedTypes,
    condition: selectedConditions,
    stock: selectedStocks,
    page,
    sort,
    limit: CATALOG_PER_PAGE,
  });

  // A page number past the end would silently duplicate the last page. 404 it instead.
  if (page > Math.max(1, result.totalPages)) notFound();

  const totalMatches = result.total;
  const totalPages = result.totalPages;
  const currentPage = result.page;
  const pageItems = result.items;

  // Facets computed once, reused for the sidebar, the overview and the FAQ.
  const categoryFacets = getCategoryFacets(allBrandProducts);
  const typeFacets = getTypeFacets(allBrandProducts);
  const conditionFacets = getConditionFacets(allBrandProducts);
  const stockFacets = getStockFacets(allBrandProducts);

  const facets: ListingFacet[] = [
    { label: 'Categories', param: 'category', options: categoryFacets, selected: selectedCategories, preview: 6 },
    { label: 'Part Types', param: 'type', options: typeFacets, selected: selectedTypes, preview: 5 },
    { label: 'Condition', param: 'condition', options: conditionFacets, selected: selectedConditions, preview: 4 },
    { label: 'Availability', param: 'stock', options: stockFacets, selected: selectedStocks, preview: 4 },
  ];

  const allCategories = getCategories();
  const brandCategories = categoryFacets
    .map((facet) => allCategories.find((category) => category.slug === facet.value))
    .filter((category): category is NonNullable<typeof category> => Boolean(category));

  const tiles: ListingTile[] = brandCategories.slice(0, 6).map((category) => ({
    slug: category.slug,
    name: category.short,
    count: category.count,
    href: `/categories/${category.slug}`,
    image: category.image,
  }));

  const products = toListingProducts(pageItems);
  const profile = buildBrandProfile(brand, allBrandProducts);

  // Brands that actually share categories with this brand: a genuinely different
  // related-brand set per page instead of the same global list.
  const brandCategorySlugs = [...new Set(allBrandProducts.map((product) => product.category))];
  const relatedBrands = getRelatedBrands(brand.name, brand.slug, brandCategorySlugs);

  const filteredActive =
    Boolean(search) ||
    selectedCategories.length + selectedTypes.length + selectedConditions.length + selectedStocks.length > 0;

  /* ── AEO / GEO content ───────────────────────────────────────────────── */
  const isCanonicalView = !hasActiveFilters(query) && currentPage === 1;
  const contentInput = {
    name: brand.name,
    partCount: allBrandProducts.length,
    categories: categoryFacets,
    types: typeFacets,
    conditions: conditionFacets,
    relatedBrands: relatedBrands.map((item) => item.name),
  };
  const overview = buildBrandOverview(contentInput);
  // Same array feeds the visible FAQ and the FAQPage JSON-LD, so they always match.
  const faqs = isCanonicalView ? buildBrandFaqs(contentInput) : [];

  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: '/' },
          { name: 'Brands', url: '/brands' },
          { name: brand.name, url: `/brands/${brand.slug}` },
        ]}
      />
      {isCanonicalView && (
        <>
          <CollectionPageJsonLd
            name={`${brand.name} Parts | AeroTurbineSpare`}
            description={overview}
            path={`/brands/${brand.slug}`}
            about={{ type: 'Brand', name: brand.name }}
            numberOfItems={allBrandProducts.length}
          />
          <FaqJsonLd faqs={faqs} />
        </>
      )}
      {products.length > 0 && (
        <ItemListJsonLd
          pageTitle={`${brand.name} Parts | AeroTurbineSpare`}
          items={products.map((product) => ({
            name: `${product.partNumber} — ${product.title}`,
            url: `/products/${product.slug || product.id}`,
            description: `${product.title} by ${brand.name}`,
            image: product.image,
          }))}
        />
      )}

      <Header />

      <main id="main-content" className="flex-1">
        <CatalogHero
          breadcrumbs={[
            { label: 'Brands', href: '/brands' },
            { label: brand.name },
          ]}
          kicker="OEM & INDUSTRIAL SPARE PARTS"
          title={`${brand.name} Parts`}
          description={
            <>
              Browse {fmt(allBrandProducts.length)} {brand.name} part numbers
              across {brandCategories.length} categories. Filter by category, part type, condition
              and availability, then request a verified quote.
            </>
          }
          categories={allCategories.map((item) => ({
            slug: item.slug,
            name: item.name,
            short: item.short,
          }))}
          basePath={`/brands/${brand.slug}`}
          searchDefault={search}
          showCategory={false}
          image={brand.logo || brandCategories[0]?.image || '/images/categories/rotating-support.jpg'}
          ribbonTitle={brand.name}
          ribbonSubtitle={`${fmt(allBrandProducts.length)} part numbers`}
        />

        <CatalogExplorer
          basePath={`/brands/${brand.slug}`}
          entityName={brand.name}
          entityShort={brand.name}
          overview={overview}
          overviewTitle="Brand Overview"
          totalCount={allBrandProducts.length}
          products={products}
          totalMatches={totalMatches}
          page={currentPage}
          pageCount={totalPages}
          perPage={result.pageSize}
          facets={facets}
          tiles={tiles}
          search={search}
          sort={sort}
          resultsTitle={filteredActive ? `Matching ${brand.name} parts` : `Available ${brand.name} Parts`}
          showBrand={false}
          fallbackBrand={brand.name}
        />

        <EntityDeepDive profile={profile} entityName={brand.name} kind="brand" />

        {/* Visible FAQ: only on the canonical (unfiltered, first-page) view */}
        <FaqSection faqs={faqs} title={`${brand.name} parts: frequently asked questions`} />

        <section className="border-t border-silver bg-white">
          <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10">
            <div className="rounded-2xl border border-silver bg-bg p-6 md:p-8">
              <h2 className="text-xl font-extrabold text-navy">
                {brand.name} parts by category
              </h2>
              <ul className="mt-4 flex flex-wrap gap-2">
                {brandCategories.map((category) => (
                  <li key={category.slug}>
                    <Link
                      href={`/brands/${brand.slug}?category=${category.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-silver bg-white px-3 py-1.5 text-[11px] font-semibold text-text transition hover:border-orange/40 hover:text-orange"
                    >
                      {brand.name} {category.short}
                      <span className="text-[10px] text-slate-400">
                        ({category.count.toLocaleString('en-US')})
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>

              <h2 className="mt-8 text-xl font-extrabold text-navy">
                Brands sharing these categories
              </h2>
              <ul className="mt-4 flex flex-wrap gap-2">
                {relatedBrands.map((item) => (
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

              <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-silver pt-6 text-xs text-text-muted">
                <Link href="/products" className="font-bold text-orange hover:underline">
                  Full product range →
                </Link>
                <Link href="/categories" className="font-bold text-orange hover:underline">
                  All categories →
                </Link>
                <Link href="https://mail.google.com/mail/?view=cm&fs=1&to=sales@aeroturbinespare.com" target='_blank' className="font-bold text-orange hover:underline">
                  Request a quote →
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
