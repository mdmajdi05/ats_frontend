import type { Metadata } from 'next';
import Link from 'next/link';
import { seoMeta } from '@/lib/seo';
import { getCategories, getCatalogStats } from '@/lib/catalog-data';
import { orderGroups, GROUP_DESCRIPTIONS } from '@/lib/category-groups';
import { buildCategoriesIndexFaqs, type GroupSummary } from '@/lib/geo-content';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { BreadcrumbJsonLd, ItemListJsonLd } from '@/components/seo/JsonLd';
import { CollectionPageJsonLd, FaqJsonLd } from '@/components/seo/StructuredData';
import FaqSection from '@/components/seo/FaqSection';
import CategoriesExplorer, {
  type CategoryCardData,
} from '@/components/catalog/CategoriesExplorer';
import siteCategories from '@/data/categories/site-categories.json';

/**
 * No 'use client' here: this page owns its metadata and structured data.
 * Only the interactive search/tabs live in <CategoriesExplorer />, which is
 * still server-rendered on first load, so crawlers receive every category link.
 *
 * Delete the metadata export from app/categories/layout.tsx (or the whole file if it
 * only passes children through) so there is one source of truth.
 */

const PAGE_TITLE = 'Gas Turbine Spare Parts by Category';

export const metadata: Metadata = seoMeta({
  title: PAGE_TITLE,
  description: `Browse ${siteCategories.length} categories of gas turbine and industrial spare parts: aero-derivative LM platforms, GE Frame, Siemens SGT, hot gas path, control systems, bearings and NSN-referenced parts. Search part numbers or request a quote.`,
  path: '/categories',
  keywords: [
    'turbine parts categories',
    'gas turbine components',
    'aero-derivative parts',
    'heavy-duty turbine parts',
    'hot gas path components',
    'turbine control systems',
    'NSN turbine parts',
  ],
  ogDescription:
    'Browse gas turbine spare parts by category: aero-derivative, heavy-duty, hot gas path, controls, rotating components and more.',
});

/** The JSON stores one image path without the /images prefix; normalize defensively. */
const normalizeImage = (src: string) =>
  src && src.startsWith('/categories/') ? `/images${src}` : src;

export default function CategoriesPage() {
  const stats = getCatalogStats();
  const live = new Map(getCategories().map((category) => [category.slug, category]));

  // Merge the static JSON (descriptions, features) with live catalog counts so the
  // index never disagrees with the individual category pages.
  const categories: CategoryCardData[] = siteCategories.map((item) => ({
    id: item.id,
    slug: item.slug,
    name: item.name,
    description: item.description,
    group: item.group,
    image: normalizeImage(item.image),
    features: item.features ?? [],
    count: live.get(item.slug)?.count ?? item.partCount ?? 0,
  }));

  const groups = orderGroups(categories.map((category) => category.group));

  const groupSummaries: GroupSummary[] = groups.map((group) => {
    const members = categories.filter((category) => category.group === group);
    return {
      name: group,
      count: members.length,
      // Short, human names for FAQ examples; skip the boilerplate-heavy aviation group.
      examples: group === 'Aviation Test Equipment' ? [] : members.slice(0, 3).map((m) => m.name),
    };
  });

  const faqs = buildCategoriesIndexFaqs({
    categoryCount: categories.length,
    totalParts: stats.products,
    groups: groupSummaries,
  });

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F9FC]">
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: '/' },
          { name: 'Categories', url: '/categories' },
        ]}
      />
      <CollectionPageJsonLd
        name={`${PAGE_TITLE} | AeroTurbineSpare`}
        description={`${categories.length} categories and ${stats.products.toLocaleString(
          'en-US',
        )} part numbers of gas turbine and industrial spare parts.`}
        path="/categories"
        numberOfItems={categories.length}
      />
      {/* Capped so the JSON-LD stays small; groups are already in priority order. */}
      <ItemListJsonLd
        pageTitle={`${PAGE_TITLE} | AeroTurbineSpare`}
        items={groups
          .flatMap((group) => categories.filter((category) => category.group === group))
          .slice(0, 60)
          .map((category) => ({
            name: category.name,
            url: `/categories/${category.slug}`,
            description:
              category.count > 0
                ? `${category.count.toLocaleString('en-US')} part numbers in ${category.name}.`
                : category.description,
          }))}
      />
      <FaqJsonLd faqs={faqs} />

      <Header />

      <main id="main-content" className="flex-1">
        <CategoriesExplorer
          categories={categories}
          groups={groups}
          totalParts={stats.products}
        >
          {/* Server-rendered: answer-first guide + group summary */}
          <section className="border-t border-slate-200 bg-white">
            <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:px-8">
              <div>
                <h2 className="text-xl font-extrabold text-[#0A1628]">
                  How to source a turbine spare part
                </h2>
                <p className="mt-3 text-sm leading-6 text-slate-600">
                  Find the category for your platform, confirm the part number, then request a
                  quote. Availability is confirmed per request, not assumed from the listing.
                </p>
                <ol className="mt-5 list-decimal space-y-3 pl-5 text-sm leading-6 text-slate-600">
                  <li>
                    <strong className="text-[#0A1628]">Search or submit an RFQ.</strong> Search by
                    part number, or share the turbine model, quantity and application.
                  </li>
                  <li>
                    <strong className="text-[#0A1628]">Review the quote.</strong> Confirm current
                    pricing, availability, lead time and documentation for the specific part.
                  </li>
                  <li>
                    <strong className="text-[#0A1628]">Check fitment and documents.</strong>{' '}
                    Review supporting documents, shipping details and terms before ordering.
                  </li>
                  <li>
                    <strong className="text-[#0A1628]">Confirm delivery.</strong> Provide the
                    destination so shipping options can be reviewed with the order.
                  </li>
                </ol>
                <p className="mt-5 text-sm text-slate-600">
                  Need a legacy or discontinued item? Read the{' '}
                  <Link href="/rare-parts" className="font-bold text-orange hover:underline">
                    hard-to-source parts guide
                  </Link>{' '}
                  or{' '}
                  <Link href="https://mail.google.com/mail/?view=cm&fs=1&to=sales@aeroturbinespare.com" className="font-bold text-orange hover:underline">
                    submit an RFQ
                  </Link>
                  .
                </p>
              </div>

              <div>
                <h2 className="text-xl font-extrabold text-[#0A1628]">Category groups</h2>
                <dl className="mt-5 space-y-4">
                  {groupSummaries.map((group) => (
                    <div key={group.name}>
                      <dt className="text-sm font-bold text-[#0A1628]">
                        {group.name}{' '}
                        <span className="font-medium text-slate-400">({group.count})</span>
                      </dt>
                      <dd className="mt-0.5 text-sm leading-6 text-slate-600">
                        {GROUP_DESCRIPTIONS[group.name] ?? 'Turbine parts and components'}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </section>

          <FaqSection faqs={faqs} title="Turbine parts categories: frequently asked questions" />
        </CategoriesExplorer>
      </main>

      <Footer />
    </div>
  );
}
