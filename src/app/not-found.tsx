import Link from 'next/link';
import type { Metadata } from 'next';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { filterCatalog, getBrands, getCategories } from '@/lib/catalog-data';
import { toListingProduct } from '@/lib/catalog-view';
import { SITE_EMAIL } from '@/lib/constants';
import NotFoundExplorer, {
  type NotFoundBrand,
  type NotFoundCategory,
  type NotFoundProduct,
} from '@/components/not-found/not-found-explorer';

export const metadata: Metadata = {
  title: 'Page Not Found',
  description:
    'The page you are looking for could not be found. Search AeroTurbineSpare gas turbine, compressor and industrial spare parts by part number, product name or brand.',
  robots: { index: false, follow: true },
};

/**
 * Only a small suggestion set goes to the browser. Serialising every catalogue
 * row into the 404 RSC payload made responses huge; the full catalogue is
 * searched server-side at /products.
 */
const SUGGESTION_SIZE = 140;
const FEATURED_SIZE = 8;

function toExplorerProduct(product: ReturnType<typeof toListingProduct>): NotFoundProduct {
  return {
    id: product.id,
    slug: product.slug,
    title: product.title,
    partNumber: product.partNumber,
    brand: product.brand,
    category: product.category,
    categoryName: product.categoryName,
    type: product.type,
    image: product.image,
    keywords: `${product.nsn} ${product.cage}`,
  };
}

export default function NotFound() {
  const catalogue = filterCatalog({});
  const products = catalogue.slice(0, SUGGESTION_SIZE).map((product) => toExplorerProduct(toListingProduct(product)));
  const featured = catalogue.slice(0, FEATURED_SIZE).map((product) => toExplorerProduct(toListingProduct(product)));

  const brands: NotFoundBrand[] = getBrands()
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
    .slice(0, 18)
    .map((brand) => ({ name: brand.name, slug: brand.slug, count: brand.count }));

  const categories: NotFoundCategory[] = getCategories().map((category) => ({
    name: category.name,
    slug: category.slug,
    short: category.short,
    description: category.description,
    count: category.count,
  }));

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Header />

      <main id="main-content" className="flex-1 bg-navy">
        <section className="relative overflow-hidden px-4 pb-24 pt-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-30"
            style={{
              backgroundImage:
                'radial-gradient(circle at 15% 15%, rgba(255,255,255,.18), transparent 45%), radial-gradient(circle at 85% 10%, rgba(255,176,32,.25), transparent 40%)',
            }}
          />
          <div className="relative mx-auto max-w-[1100px] text-white">
            <p className="text-[11px] font-extrabold uppercase tracking-[2px] text-orange-light">
              404 · Page not found
            </p>
            <h1 className="mt-3 max-w-3xl text-4xl font-extrabold leading-tight md:text-5xl">
              This page took an unscheduled outage.
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/70 md:text-base">
              The page you were looking for has moved or does not exist. Search the product range below
              by part number, brand or component — or send our sourcing team the reference and we
              will find the right option.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/"
                className="inline-flex items-center justify-center rounded-xl bg-orange px-6 py-3 text-sm font-extrabold text-white transition hover:bg-orange/90"
              >
                Go to Home
              </Link>
              <a
                href={`https://mail.google.com/mail/?view=cm&fs=1&to=${SITE_EMAIL}?su=${encodeURIComponent('Part enquiry from AeroTurbineSpare')}`}
                className="inline-flex items-center justify-center rounded-xl border border-white/30 px-6 py-3 text-sm font-bold text-white transition hover:border-orange-light hover:text-orange-light"
                target="_blank"
              >
                Email our team
              </a>
              <Link
                href="/products"
                className="inline-flex items-center justify-center rounded-xl border border-white/30 px-6 py-3 text-sm font-bold text-white transition hover:border-orange-light hover:text-orange-light"
              >
                Browse all products
              </Link>
            </div>
          </div>
        </section>

        <NotFoundExplorer
          products={products}
          featured={featured}
          brands={brands}
          categories={categories}
        />
      </main>

      <Footer />
    </div>
  );
}
