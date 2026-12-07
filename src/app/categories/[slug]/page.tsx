import { cache } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { seoMeta } from '@/lib/seo';
import {
  CATALOG_PER_PAGE,
  filterCatalog,
  getBrandFacets,
  getBrands,
  getCategories,
  getCategoryBySlug,
  getConditionFacets,
  getStockFacets,
  getTypeFacets,
  searchCatalog,
  toArray,
  toInt,
  toStr,
} from '@/lib/catalog-data';
import { toListingProducts } from '@/lib/catalog-view';
import { buildCategoryProfile } from '@/lib/entity-profile';
import { buildCategoryFaqs, buildCategoryOverview, fmt } from '@/lib/geo-content';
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
import siteCategories from '@/data/categories/site-categories.json';

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

const SORT_VALUES = ['relevance', 'part', 'name', 'brand'];

/** Request-scoped memo: generateMetadata and the page share one filterCatalog call. */
const getCategoryProducts = cache((slug: string) => filterCatalog({ category: slug }));

/** True when the URL is a filtered, searched or re-sorted view (these are noindex). */
function hasActiveFilters(query: Record<string, string | string[] | undefined>) {
  const sort = toStr(query.sort);
  return Boolean(
    toStr(query.search) ||
      toArray(query.brand).length ||
      toArray(query.type).length ||
      toArray(query.condition).length ||
      toArray(query.stock).length ||
      (sort && sort !== 'relevance'),
  );
}

export async function generateMetadata({
  params,
  searchParams,
}: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const query = await searchParams;
  const category = getCategoryBySlug(slug);
  if (!category) {
    return seoMeta({
      title: 'Category Not Found',
      description: 'The requested product category could not be found.',
      path: `/categories/${slug}`,
      noIndex: true,
    });
  }

  const direct = getCategoryProducts(slug);
  const isFiltered = hasActiveFilters(query);
  const pageCount = Math.max(1, Math.ceil(direct.length / CATALOG_PER_PAGE));
  const page = Math.min(toInt(query.page), pageCount);
  const pageLabel = page > 1 ? ` – Page ${page} of ${pageCount}` : '';
  const brandCount = new Set(direct.map((product) => product.manufacturer)).size;

  return seoMeta({
    title:
      direct.length > 0
        ? `${category.name} – ${direct.length.toLocaleString('en-US')} Part Numbers`
        : `${category.name} – Gas Turbine Spare Parts`,
    description:
      direct.length > 0
        ? `Browse ${direct.length.toLocaleString('en-US')} ${category.name.toLowerCase()} part numbers from ${brandCount} brands. Filter by brand, part type, condition and availability, then request a verified quote from AeroTurbineSpare.${pageLabel}`
        : `Source ${category.name.toLowerCase()} for gas turbine and industrial plants. Search by part number or request a sourcing review from AeroTurbineSpare.`,
    path:
      isFiltered || page <= 1
        ? `/categories/${category.slug}`
        : `/categories/${category.slug}?page=${page}`,
    noIndex: isFiltered || direct.length === 0,
    keywords: [
      `${category.name} spare parts`,
      `${category.name.toLowerCase()} gas turbine`,
      `buy ${category.name.toLowerCase()}`,
      ...getBrands()
        .slice(0, 5)
        .map((brand) => `${brand.name} ${category.name.toLowerCase()}`),
    ],
    ogImage: category.image,
  });
}

export default async function CategoryPage({ params, searchParams }: CategoryPageProps) {
  const { slug } = await params;
  const query = await searchParams;
  const category = getCategoryBySlug(slug);
  if (!category) notFound();

  const search = toStr(query.search);
  const selectedBrands = toArray(query.brand);
  const selectedTypes = toArray(query.type);
  const selectedConditions = toArray(query.condition);
  const selectedStocks = toArray(query.stock);
  const sort = SORT_VALUES.includes(toStr(query.sort)) ? toStr(query.sort) : 'relevance';
  const page = toInt(query.page);

  const direct = getCategoryProducts(slug);

  // Categories that exist in the taxonomy but have no bundled part numbers yet
  // still get a useful page: show keyword-related parts and a sourcing CTA.
  let related = direct;
  if (direct.length === 0) {
    const keyword = category.name
      .replace(/gas turbine|turbine|parts|components/gi, '')
      .replace(/\s+/g, ' ')
      .trim();
    related = keyword ? filterCatalog({ search: keyword.split(' ').slice(0, 2).join(' ') }) : [];
  }

  // One source for every facet and summary below (was computed as `scope` and `direct`).
  const source = direct.length ? direct : related;

  const result = searchCatalog({
    search,
    category: slug,
    brand: selectedBrands,
    type: selectedTypes,
    condition: selectedConditions,
    stock: selectedStocks,
    page,
    sort,
    limit: CATALOG_PER_PAGE,
  });

  // A page number past the end would silently duplicate the last page. 404 it instead.
  if (direct.length > 0 && page > Math.max(1, result.totalPages)) notFound();

  // If the category has no direct inventory, fall back to the keyword results.
  const displayItems = direct.length === 0 ? related.slice(0, CATALOG_PER_PAGE) : result.items;
  const totalMatches = direct.length === 0 ? related.length : result.total;
  const currentPage = direct.length === 0 ? 1 : result.page;
  const totalPages = direct.length === 0 ? 1 : result.totalPages;

  const brandFacets = getBrandFacets(source);
  const typeFacets = getTypeFacets(source);
  const conditionFacets = getConditionFacets(source);
  const stockFacets = getStockFacets(source);

  const facets: ListingFacet[] = [
    { label: 'Brands', param: 'brand', options: brandFacets, selected: selectedBrands, preview: 6 },
    { label: 'Part Types', param: 'type', options: typeFacets, selected: selectedTypes, preview: 5 },
    { label: 'Condition', param: 'condition', options: conditionFacets, selected: selectedConditions, preview: 4 },
    { label: 'Availability', param: 'stock', options: stockFacets, selected: selectedStocks, preview: 4 },
  ];

  const siblingCategories = getCategories()
    .filter((item) => item.group === category.group && item.slug !== category.slug)
    .slice(0, 5);

  // Unique per category: siblings from the same group first, then a few
  // complementary categories to fill the row.
  const relatedCategoryLinks = [
    ...siblingCategories,
    ...getCategories().filter(
      (item) =>
        item.slug !== category.slug &&
        !siblingCategories.some((sibling) => sibling.slug === item.slug),
    ),
  ].slice(0, 10);

  const tiles: ListingTile[] = [
    {
      slug: 'all',
      name: `All ${category.short}`,
      count: direct.length,
      href: `/categories/${category.slug}`,
      image: category.image,
    },
    ...siblingCategories.map((item) => ({
      slug: item.slug,
      name: item.short,
      count: item.count,
      href: `/categories/${item.slug}`,
      image: item.image,
    })),
  ];

  const products = toListingProducts(displayItems);
  const categoryBrands = brandFacets.slice(0, 18);
  const profile = buildCategoryProfile(category, source);

  const filteredActive =
    Boolean(search) ||
    selectedBrands.length + selectedTypes.length + selectedConditions.length + selectedStocks.length > 0;

  /* ── AEO / GEO content ───────────────────────────────────────────────── */
  const isCanonicalView = !hasActiveFilters(query) && currentPage === 1;
  const features = siteCategories.find((item) => item.slug === category.slug)?.features ?? [];
  const contentInput = {
    name: category.name,
    short: category.short,
    group: category.group,
    description: category.description,
    features,
    partCount: direct.length,
    brands: brandFacets,
    types: typeFacets,
    conditions: conditionFacets,
    siblings: siblingCategories.map((item) => item.name),
  };
  const overview = buildCategoryOverview(contentInput);
  // Same array feeds the visible FAQ and the FAQPage JSON-LD, so they always match.
  const faqs = isCanonicalView ? buildCategoryFaqs(contentInput) : [];
  // Noindexed (empty) categories get the visible FAQ for users but no extra markup.
  const emitMarkup = isCanonicalView && direct.length > 0;

  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: '/' },
          { name: 'Products', url: '/products' },
          { name: category.name, url: `/categories/${category.slug}` },
        ]}
      />
      {emitMarkup && (
        <>
          <CollectionPageJsonLd
            name={`${category.name} | AeroTurbineSpare`}
            description={overview}
            path={`/categories/${category.slug}`}
            about={{ type: 'Thing', name: category.name }}
            numberOfItems={direct.length}
          />
          <FaqJsonLd faqs={faqs} />
        </>
      )}
      {products.length > 0 && (
        <ItemListJsonLd
          pageTitle={`${category.name} | AeroTurbineSpare`}
          items={products.map((product) => ({
            name: `${product.partNumber} — ${product.title}`,
            url: `/products/${product.slug || product.id}`,
            description: `${product.title} by ${product.brand}`,
            image: product.image,
          }))}
        />
      )}

      <Header />

      <main id="main-content" className="flex-1">
        <CatalogHero
          breadcrumbs={[
            { label: 'Products', href: '/products' },
            { label: category.short },
          ]}
          kicker={category.group}
          title={category.name}
          description={
            direct.length > 0 ? (
              <>
                {category.description} {fmt(direct.length)} part numbers across{' '}
                {new Set(direct.map((product) => product.manufacturer)).size} brands, supplied
                worldwide on request.
              </>
            ) : (
              <>
                {category.description} Search the product range or send us the part number and our team
                will review sourcing options for you.
              </>
            )
          }
          categories={getCategories().map((item) => ({
            slug: item.slug,
            name: item.name,
            short: item.short,
          }))}
          basePath={`/categories/${category.slug}`}
          searchDefault={search}
          showCategory={false}
          image={category.image}
          ribbonTitle={category.short}
          ribbonSubtitle={`${fmt(direct.length)} listed part numbers`}
        />

        {direct.length === 0 && (
          <div className="mx-auto max-w-[1440px] px-4 pt-6 sm:px-6 lg:px-10">
            <div className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-900">
              <b>No listed part numbers in this category yet.</b> You can still search the full
              product range for related components, or{' '}
              <Link href={`https://mail.google.com/mail/?view=cm&fs=1&to=sales@aeroturbinespare.com&su=Request-For-Quote&body=partNumber=${encodeURIComponent(category.name)}`} className="font-bold underline">
                request sourcing for {category.name}
              </Link>
              .
            </div>
          </div>
        )}

        <CatalogExplorer
          basePath={`/categories/${category.slug}`}
          entityName={category.short}
          entityShort={category.short}
          overview={overview}
          overviewTitle="Category Overview"
          totalCount={direct.length}
          products={products}
          totalMatches={totalMatches}
          page={currentPage}
          pageCount={totalPages}
          perPage={result.pageSize}
          facets={facets}
          tiles={tiles}
          search={search}
          sort={sort}
          resultsTitle={
            direct.length === 0
              ? `Related parts for ${category.short}`
              : filteredActive
                ? `Matching ${category.short} parts`
                : `Available ${category.name}`
          }
          fallbackBrand={category.name}
        />

        <EntityDeepDive profile={profile} entityName={category.name} kind="category" />

        {/* Visible FAQ: only on the canonical (unfiltered, first-page) view */}
        <FaqSection faqs={faqs} title={`${category.name}: frequently asked questions`} />

        <section className="border-t border-silver bg-white">
          <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10">
            <div className="rounded-2xl border border-silver bg-bg p-6 md:p-8">
              <h2 className="text-xl font-extrabold text-navy">
                Brands in {category.name}
              </h2>
              {categoryBrands.length > 0 ? (
                <ul className="mt-4 flex flex-wrap gap-2">
                  {categoryBrands.map((brand) => (
                    <li key={brand.value}>
                      <Link
                        href={`/brands/${brand.value}`}
                        className="inline-flex items-center gap-1.5 rounded-full border border-silver bg-white px-3 py-1.5 text-[11px] font-semibold text-text transition hover:border-orange/40 hover:text-orange"
                      >
                        {brand.label}
                        <span className="text-[10px] text-slate-400">({brand.count})</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm text-text-muted">
                  No brand-specific inventory is listed for this category yet. Our team can still
                  review your requirement.
                </p>
              )}

              <h2 className="mt-8 text-xl font-extrabold text-navy">
                More in {category.group}
              </h2>
              <ul className="mt-4 flex flex-wrap gap-2">
                {relatedCategoryLinks.map((item) => (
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
                <Link href="/products" className="font-bold text-orange hover:underline">
                  Browse the full product range →
                </Link>
                <Link href="/part-numbers" className="font-bold text-orange hover:underline">
                  A–Z part number index →
                </Link>
                <Link href="/brands" className="font-bold text-orange hover:underline">
                  All brands →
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
