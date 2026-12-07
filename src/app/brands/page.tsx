import type { Metadata } from 'next';
import Link from 'next/link';
import { seoMeta } from '@/lib/seo';
import { getBrands, getCategories, getCatalogStats, filterCatalog } from '@/lib/catalog-data';
import { buildBrandsIndexFaqs, fmt } from '@/lib/geo-content';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { BreadcrumbJsonLd, ItemListJsonLd } from '@/components/seo/JsonLd';
import { CollectionPageJsonLd, FaqJsonLd } from '@/components/seo/StructuredData';
import FaqSection from '@/components/seo/FaqSection';
import BrandsArticle from '@/app/brands/AboutCompanyArticle';

export const metadata: Metadata = seoMeta({
  title: 'Gas Turbine Parts Brands We Supply',
  description:
    'Browse gas turbine and industrial spare parts by manufacturer, including GE, Siemens Energy, Alstom, Ansaldo Energia, Solar Turbines and Bently Nevada. Filter part numbers and request a quote.',
  path: '/brands',
  keywords: [
    'gas turbine parts brands',
    'GE turbine parts',
    'Siemens turbine parts',
    'Alstom turbine parts',
    'Ansaldo Energia parts',
    'Solar Turbines parts',
    'industrial parts manufacturers',
  ],
  ogImage: '/images/categories/ge-frame.jpg',
});

const TABLE_ROWS = 12;

export default function BrandsPage() {
  const brands = getBrands();
  const categories = getCategories();
  const stats = getCatalogStats();

  // Computed once and reused for the cards, the table, the FAQ and the JSON-LD.
  const rows = brands.map((brand) => {
    const brandProducts = filterCatalog({ brand: brand.slug });
    const categorySlugs = [...new Set(brandProducts.map((product) => product.category))];
    const categoryNames = categorySlugs.map(
      (slug) => categories.find((item) => item.slug === slug)?.short ?? slug,
    );
    return { brand, categoryCount: categorySlugs.length, categoryNames };
  });

  const topRows = [...rows]
    .sort((a, b) => b.brand.count - a.brand.count || a.brand.name.localeCompare(b.brand.name))
    .slice(0, TABLE_ROWS);

  const faqs = buildBrandsIndexFaqs({
    brandCount: brands.length,
    totalParts: stats.products,
    categoryCount: categories.length,
    topBrands: topRows.map(({ brand }) => ({ name: brand.name, count: brand.count })),
  });

  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: '/' },
          { name: 'Brands', url: '/brands' },
        ]}
      />
      <CollectionPageJsonLd
        name="Gas Turbine Parts Brands | AeroTurbineSpare"
        description={`${brands.length} manufacturers and ${fmt(
          stats.products,
        )} gas turbine and industrial part numbers.`}
        path="/brands"
        numberOfItems={brands.length}
      />
      <ItemListJsonLd
        pageTitle="Gas Turbine Parts Brands | AeroTurbineSpare"
        items={brands.map((brand) => ({
          name: brand.name,
          url: `/brands/${brand.slug}`,
          description: `${brand.count.toLocaleString('en-US')} gas turbine and industrial part numbers from ${brand.name}.`,
        }))}
      />
      <FaqJsonLd faqs={faqs} />

      <Header />

      <main id="main-content" className="flex-1">
        <section className="relative overflow-hidden bg-navy px-5 py-14 text-white md:px-[7%] md:py-20">
          <div className="absolute inset-0 opacity-20">
            <img
              src="/images/categories/ge-frame.jpg"
              alt=""
              className="h-full w-full object-cover"
              aria-hidden="true"
            />
          </div>
          <div className="relative mx-auto max-w-[1440px]">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-orange-light">
              Brands
            </p>
            <h1 className="mt-3 max-w-3xl text-3xl font-bold leading-tight md:text-5xl">
              Brands We Supply
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-white/70 md:text-base">
              Gas turbine and industrial spare parts from {brands.length} manufacturers across{' '}
              {stats.products.toLocaleString('en-US')} part numbers and {categories.length}{' '}
              categories. Choose a brand to filter its product range by category, part type and
              condition.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 rounded-xl bg-orange px-5 py-3 text-sm font-bold text-white transition hover:bg-brand-dark"
              >
                Browse the full product range →
              </Link>
              <Link
                href="/part-numbers"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/10"
              >
                A–Z part number index
              </Link>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {rows.map(({ brand, categoryCount, categoryNames }) => (
              <Link
                key={brand.slug}
                href={`/brands/${brand.slug}`}
                className="group flex flex-col rounded-2xl border border-silver bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-orange/40 hover:shadow-lg"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-bg">
                    {brand.logo ? (
                      <img
                        src={brand.logo}
                        alt={`${brand.name} logo`}
                        className="h-8 w-8 object-contain"
                        loading="lazy"
                      />
                    ) : (
                      <span className="text-base font-black text-orange">
                        {brand.name.charAt(0)}
                      </span>
                    )}
                  </span>
                  <div className="min-w-0">
                    <h2 className="truncate text-sm font-bold text-navy group-hover:text-orange">
                      {brand.name}
                    </h2>
                    <p className="text-[11px] text-text-muted">
                      {brand.count.toLocaleString('en-US')} part numbers
                    </p>
                  </div>
                </div>
                <p className="mt-4 line-clamp-2 text-xs leading-relaxed text-text-muted">
                  {categoryCount} categories including {categoryNames.slice(0, 3).join(', ')}.
                </p>
                <span className="mt-4 inline-flex items-center gap-1 text-[11px] font-bold text-orange">
                  Browse {brand.name} parts →
                </span>
              </Link>
            ))}
          </div>

          {/* Extractable summary: tables are among the easiest formats for answer engines to quote */}
          <div className="mt-10 rounded-2xl border border-silver bg-white p-6">
            <h2 className="text-lg font-extrabold text-navy">
              Top manufacturers by listed part numbers
            </h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-sm">
                <caption className="sr-only">
                  Manufacturers ranked by number of listed part numbers
                </caption>
                <thead>
                  <tr className="border-b border-silver text-[11px] uppercase tracking-wider text-text-muted">
                    <th scope="col" className="py-2 pr-4 font-bold">Manufacturer</th>
                    <th scope="col" className="py-2 pr-4 text-right font-bold">Part numbers</th>
                    <th scope="col" className="py-2 pr-4 text-right font-bold">Categories</th>
                    <th scope="col" className="py-2 font-bold">Main categories</th>
                  </tr>
                </thead>
                <tbody>
                  {topRows.map(({ brand, categoryCount, categoryNames }) => (
                    <tr key={brand.slug} className="border-b border-silver/60 last:border-0">
                      <th scope="row" className="py-2.5 pr-4 font-semibold text-navy">
                        <Link href={`/brands/${brand.slug}`} className="hover:text-orange">
                          {brand.name}
                        </Link>
                      </th>
                      <td className="py-2.5 pr-4 text-right tabular-nums">
                        {brand.count.toLocaleString('en-US')}
                      </td>
                      <td className="py-2.5 pr-4 text-right tabular-nums">{categoryCount}</td>
                      <td className="py-2.5 text-text-muted">
                        {categoryNames.slice(0, 3).join(', ')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-10 rounded-2xl border border-silver bg-white p-6">
            <h2 className="text-lg font-extrabold text-navy">Browse by category instead</h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {categories.map((category) => (
                <li key={category.slug}>
                  <Link
                    href={`/categories/${category.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-silver bg-bg px-3 py-1.5 text-[11px] font-semibold text-text transition hover:border-orange/40 hover:text-orange"
                  >
                    {category.name}
                    <span className="text-[10px] text-slate-400">
                      ({category.count.toLocaleString('en-US')})
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
        <BrandsArticle
          brandCount={brands.length}
          totalParts={stats.products}
          categoryCount={categories.length}
          topBrands={topRows.slice(0, 6).map(({ brand }) => brand.name)}
        />

        <FaqSection faqs={faqs} title="Turbine parts brands: frequently asked questions" />
      </main>

      <Footer />
    </div>
  );
}

