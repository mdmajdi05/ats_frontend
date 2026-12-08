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
const RFQ_HREF =
  'https://mail.google.com/mail/?view=cm&fs=1&to=sales@aeroturbinespare.com';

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

/** Sourcing steps are a true sequence, so they get a numbered timeline. */
const STEPS = [
  {
    title: 'Search or submit an RFQ',
    body: 'Search by part number, or share the turbine model, quantity and application.',
  },
  {
    title: 'Review the quote',
    body: 'Confirm current pricing, availability, lead time and documentation for the specific part.',
  },
  {
    title: 'Check fitment and documents',
    body: 'Review supporting documents, shipping details and terms before ordering.',
  },
  {
    title: 'Confirm delivery',
    body: 'Provide the destination so shipping options can be reviewed with the order.',
  },
];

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

  const headlineStats = [
    { value: stats.products.toLocaleString('en-US'), label: 'part numbers indexed' },
    { value: categories.length.toLocaleString('en-US'), label: 'categories' },
    { value: groups.length.toLocaleString('en-US'), label: 'platform and system groups' },
  ];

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
          {/* Server-rendered: sourcing guide on a light panel */}
          <section
            aria-labelledby="sourcing-heading"
            className="relative overflow-hidden border-t border-slate-200 bg-[#F8F9FC] text-[#0A1628]"
          >
            {/* One soft glow, the only decorative effect on the page */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-40 -top-40 h-[28rem] w-[28rem] rounded-full bg-orange/15 blur-3xl"
            />

            <div className="relative mx-auto grid max-w-7xl gap-14 px-4 py-16 sm:px-6 lg:grid-cols-5 lg:gap-16 lg:px-8 lg:py-24 2xl:px-[40px]">
              <div className="lg:col-span-2">
                <h2
                  id="sourcing-heading"
                  className="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl 2xl:text-5xl"
                >
                  From part number to purchase order in four steps
                </h2>
                <p className="mt-4 max-w-md text-base leading-7 text-slate-600 2xl:text-lg">
                  Find the category for your platform, confirm the part number, then request a
                  quote. Availability is confirmed per request, not assumed from the listing.
                </p>

                <div className="mt-8 flex flex-wrap gap-3">
                  <a
                    href={RFQ_HREF}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center rounded-lg bg-orange px-5 py-3 text-sm font-bold text-white shadow-lg shadow-orange/25 transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A1628] 2xl:text-base"
                  >
                    Submit an RFQ
                  </a>
                  <Link
                    href="/rare-parts"
                    className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-[#0A1628] transition hover:border-[#0A1628] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A1628] 2xl:text-base"
                  >
                    Hard-to-source parts guide
                  </Link>
                </div>
                <p className="mt-4 text-sm text-slate-500 2xl:text-base">
                  Need a legacy or discontinued item? Start with the guide.
                </p>
              </div>

              {/* Timeline: a real sequence, so numbered markers are justified */}
              <ol className="relative lg:col-span-3">
                <span
                  aria-hidden="true"
                  className="absolute bottom-6 left-[1.4rem] top-6 w-px bg-gradient-to-b from-orange via-slate-300 to-transparent"
                />
                {STEPS.map((step, index) => (
                  <li key={step.title} className="relative flex gap-5 pb-8 last:pb-0">
                    <span className="relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-orange/60 bg-white text-sm font-extrabold text-orange shadow-sm 2xl:text-base">
                      {index + 1}
                    </span>
                    <div className="flex-1 rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-orange/50 hover:shadow-md">
                      <h3 className="text-base font-bold text-[#0A1628] 2xl:text-lg">{step.title}</h3>
                      <p className="mt-1.5 text-sm leading-6 text-slate-600 2xl:text-base">{step.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            {/* Real catalog figures, pinned to the bottom edge of the panel */}
            <dl className="relative border-t border-slate-200 bg-white/70 backdrop-blur-sm">
              <div className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-slate-200 px-4 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-6 lg:px-8 2xl:px-[40px]">
                {headlineStats.map((stat) => (
                  <div key={stat.label} className="flex items-baseline gap-3 px-2 py-6 sm:px-8">
                    <dd className="order-1 text-3xl font-extrabold tabular-nums text-[#0A1628] 2xl:text-4xl">
                      {stat.value}
                    </dd>
                    <dt className="order-2 text-sm text-slate-500 2xl:text-base">{stat.label}</dt>
                  </div>
                ))}
              </div>
            </dl>
          </section>

          {/* Server-rendered: category groups */}
          <section aria-labelledby="groups-heading" className="bg-white">
            <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20 2xl:px-[40px]">
              <div className="max-w-2xl">
                <h2
                  id="groups-heading"
                  className="text-2xl font-extrabold tracking-tight text-[#0A1628] sm:text-3xl 2xl:text-4xl"
                >
                  Browse by platform and system
                </h2>
                <p className="mt-3 text-base leading-7 text-slate-600 2xl:text-lg">
                  Every category belongs to one of {groups.length} groups. Pick the group that
                  matches your turbine or subsystem.
                </p>
              </div>

              <dl className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {groupSummaries.map((group) => (
                  <div
                    key={group.name}
                    className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-[#F8F9FC] p-6 transition hover:-translate-y-0.5 hover:border-orange/50 hover:bg-white hover:shadow-xl hover:shadow-slate-900/5"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute inset-y-0 left-0 w-1 bg-orange/0 transition group-hover:bg-orange"
                    />
                    <div className="flex items-start justify-between gap-4">
                      <dt className="text-base font-bold leading-snug text-[#0A1628] 2xl:text-lg">
                        {group.name}
                      </dt>
                      <span className="shrink-0 rounded-full bg-[#0A1628] px-2.5 py-1 text-xs font-bold tabular-nums text-white 2xl:text-sm">
                        {group.count} {group.count === 1 ? 'category' : 'categories'}
                      </span>
                    </div>
                    <dd className="mt-3 text-sm leading-6 text-slate-600 2xl:text-base">
                      {GROUP_DESCRIPTIONS[group.name] ?? 'Turbine parts and components'}
                    </dd>
                    {group.examples.length > 0 && (
                      <dd className="mt-4 flex flex-wrap gap-1.5">
                        {group.examples.map((name) => (
                          <span
                            key={name}
                            className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-600 2xl:text-sm"
                          >
                            {name}
                          </span>
                        ))}
                      </dd>
                    )}
                  </div>
                ))}
              </dl>
            </div>
          </section>

          <FaqSection faqs={faqs} title="Turbine parts categories: frequently asked questions" />
        </CategoriesExplorer>
      </main>

      <Footer />
    </div>
  );
}