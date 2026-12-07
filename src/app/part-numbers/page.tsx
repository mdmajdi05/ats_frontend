import type { Metadata } from 'next';
import Link from 'next/link';
import { seoMeta } from '@/lib/seo';
import { getPartIndex, getCatalogStats } from '@/lib/catalog-data';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import CatalogSearch from '@/components/catalog/CatalogSearch';
import { BreadcrumbJsonLd, ItemListJsonLd } from '@/components/seo/JsonLd';

const PART_INDEX_CAP = 20;

export const metadata: Metadata = seoMeta({
  title: 'A–Z Gas Turbine Part Number Index',
  description:
    'Search gas turbine and industrial part numbers A–Z by brand and category. Find a part number and request availability, lead time and pricing from AeroTurbineSpare.',
  path: '/part-numbers',
  keywords: [
    'gas turbine part number search',
    'part number index',
    'GE part numbers',
    'Siemens part numbers',
    'industrial spare part lookup',
    'NSN part number search',
  ],
  ogImage: '/images/part-engine-1.jpg',
});

export default function PartNumbersPage() {
  const groups = getPartIndex();
  const stats = getCatalogStats();
  const total = groups.reduce((sum, group) => sum + group.products.length, 0);
  const cappedGroups = groups.map((group) => ({
    ...group,
    products: group.products.slice(0, PART_INDEX_CAP),
  }));

  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: '/' },
          { name: 'Part Number Index', url: '/part-numbers' },
        ]}
      />
      <ItemListJsonLd
        pageTitle="A–Z Gas Turbine Part Number Index | AeroTurbineSpare"
        items={cappedGroups
          .flatMap((group) => group.products)
          .slice(0, 200)
          .map((product) => ({
            name: `${product.partNumber} — ${product.shortDescription}`,
            url: `/products/${product.slug || product.id}`,
            description: `${product.shortDescription} by ${product.manufacturer}`,
          }))}
      />

      <Header />

      <main id="main-content" className="flex-1">
        <section className="bg-navy px-5 py-14 text-white md:px-[7%] md:py-20">
          <div className="mx-auto max-w-[1440px]">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-orange-light">
              Product Index
            </p>
            <h1 className="mt-3 max-w-3xl text-3xl font-bold leading-tight md:text-5xl">
              Part Number Index
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-white/70 md:text-base">
              {total.toLocaleString('en-US')} indexed part numbers across gas turbine, compressor,
              control, instrumentation and accessory categories. Search a part number or browse the
              A–Z groups below.
            </p>
            <div className="mt-6 max-w-2xl">
              <CatalogSearch
                basePath="/products"
                showCategory={false}
                placeholder="Search a part number, NSN or CAGE code…"
              />
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10">
          <nav aria-label="Part number groups" className="mb-8 flex flex-wrap gap-2">
            {cappedGroups.map((group) => (
              <a
                key={group.key}
                href={`#group-${group.key}`}
                className="rounded-full border border-silver bg-white px-3 py-1.5 text-xs font-bold text-navy transition hover:border-orange/40 hover:text-orange"
              >
                {group.key} ({group.products.length})
              </a>
            ))}
          </nav>

          <div className="space-y-10">
            {cappedGroups.map((group) => (
              <section key={group.key} id={`group-${group.key}`} className="scroll-mt-28">
                <h2 className="mb-4 border-b border-silver pb-2 text-xl font-bold text-navy">
                  {group.key}
                </h2>
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {group.products.map((product) => (
                    <Link
                      key={product.id}
                      href={`/products/${product.slug || product.id}`}
                      className="group flex items-center justify-between gap-3 rounded-xl border border-silver bg-white px-4 py-3 transition hover:border-orange/40 hover:shadow-md"
                    >
                      <span className="min-w-0">
                        <span className="block truncate font-mono text-xs font-bold text-navy">
                          {product.partNumber}
                        </span>
                        <span className="mt-0.5 block truncate text-[10px] text-text-muted">
                          {product.manufacturer} · {product.shortDescription}
                        </span>
                      </span>
                      <span className="shrink-0 text-orange transition group-hover:translate-x-1">→</span>
                    </Link>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <div className="mt-12 rounded-2xl border border-silver bg-white p-6 text-center">
            <p className="text-sm font-bold text-navy">
              Can’t find the part number you need?
            </p>
            <p className="mx-auto mt-2 max-w-xl text-xs text-text-muted">
              The index shows a sample of each letter group. Search the full {stats.products.toLocaleString('en-US')}-part
              product range, or send us the part number and our team will review sourcing options.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/products"
                className="rounded-xl bg-navy px-5 py-2.5 text-xs font-bold text-white transition hover:bg-navy-light"
              >
                Search the full product range →
              </Link>
              <Link
                href="https://mail.google.com/mail/?view=cm&fs=1&to=sales@aeroturbinespare.com" target='_blank'
                className="rounded-xl border border-orange px-5 py-2.5 text-xs font-bold text-orange transition hover:bg-orange/5"
              >
                Request a quote →
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
