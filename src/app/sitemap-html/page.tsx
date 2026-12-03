import type { Metadata } from 'next';
import type { ElementType, ReactNode } from 'react';
import Link from 'next/link';
import { cookies } from 'next/headers';
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Navigation,
  Layers3,
  Package,
  Boxes,
  Factory,
  Newspaper,
  FolderTree,
  Tag,
  Map as MapIcon,
} from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Breadcrumb from '@/components/ui/Breadcrumb';
import { BreadcrumbJsonLd } from '@/components/seo/JsonLd';
import CountrySelect from './CountrySelect';
import {
  buildHtmlSitemap,
  normalizeCountry,
  SITEMAP_PAGE_SIZE,
  type SitemapSectionKey,
  type SitemapLink,
} from '@/lib/html-sitemap';
import { COUNTRY_COOKIE, getCountry } from '@/lib/countries';
import { SITE_URL, SITE_NAME, OG_IMAGE } from '@/lib/constants';
import { cn } from '@/lib/utils';

const SITEMAP_PATH = '/sitemap-html';
const SITEMAP_TITLE = 'HTML Sitemap — Every Page';
const SITEMAP_DESC =
  'Browse every page on AeroTurbineSpare: the full product range, categories, industries, and knowledge base. Complete HTML sitemap with country selection and pagination.';

// NOTE: This page is country-agnostic (only `/sitemap-html` exists — see
// src/proxy.ts STATIC_PREFIXES), so we build metadata manually instead of using
// `seoMeta()` which would emit hreflang alternates for non-existent /{cc} URLs.
export const metadata: Metadata = {
  title: SITEMAP_TITLE,
  description: SITEMAP_DESC,
  keywords:
    'AeroTurbineSpare sitemap, HTML sitemap, gas turbine parts index, product sitemap, site navigation',
  alternates: { canonical: `${SITE_URL}${SITEMAP_PATH}` },
  robots: { index: true, follow: true },
  openGraph: {
    type: 'website',
    title: SITEMAP_TITLE,
    description: SITEMAP_DESC,
    url: `${SITE_URL}${SITEMAP_PATH}`,
    siteName: SITE_NAME,
    images: [{ url: OG_IMAGE, width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: SITEMAP_TITLE,
    description: SITEMAP_DESC,
    images: [OG_IMAGE],
  },
};

const SECTION_ICON: Record<SitemapSectionKey, ElementType> = {
  main: Navigation,
  platform: Layers3,
  partCategory: Package,
  productCategory: Boxes,
  brand: Boxes,
  industry: Factory,
  blogPost: Newspaper,
  blogCategory: FolderTree,
  blogTag: Tag,
  product: Boxes,
};

/** Windowed page numbers with `null` used as an ellipsis marker. */
function pageWindow(current: number, total: number, span = 2): (number | null)[] {
  const pages = new Set<number>([1, total]);
  for (let i = current - span; i <= current + span; i += 1) {
    if (i >= 1 && i <= total) pages.add(i);
  }
  const sorted = [...pages].sort((a, b) => a - b);
  const out: (number | null)[] = [];
  let prev = 0;
  for (const n of sorted) {
    if (prev && n - prev > 1) out.push(null);
    out.push(n);
    prev = n;
  }
  return out;
}

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function HtmlSitemapPage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const cookieStore = await cookies();

  const requestedCountry =
    typeof sp.country === 'string' ? sp.country : cookieStore.get(COUNTRY_COOKIE)?.value;
  const country = normalizeCountry(requestedCountry);
  const countryName = getCountry(country).name;

  const sitemap = await buildHtmlSitemap(country);

  const rawPage = typeof sp.page === 'string' ? Number.parseInt(sp.page, 10) : 1;
  const page = Number.isFinite(rawPage)
    ? Math.min(Math.max(rawPage, 1), sitemap.totalPages)
    : 1;

  const start = (page - 1) * SITEMAP_PAGE_SIZE;
  const pageLinks = sitemap.links.slice(start, start + SITEMAP_PAGE_SIZE);

  const sectionMeta = new Map<SitemapSectionKey, (typeof sitemap.sections)[number]>(
    sitemap.sections.map((s) => [s.key, s]),
  );

  // Contiguous links grouped by section, so we can show a heading per group.
  const groups: { key: SitemapSectionKey; links: SitemapLink[] }[] = [];
  for (const link of pageLinks) {
    const last = groups[groups.length - 1];
    if (last && last.key === link.section) last.links.push(link);
    else groups.push({ key: link.section, links: [link] });
  }

  const buildHref = (p: number) => `/sitemap-html?country=${country}&page=${p}`;
  const windowPages = pageWindow(page, sitemap.totalPages);

  const rangeStart = start + 1;
  const rangeEnd = start + pageLinks.length;

  return (
    <div className="min-h-screen flex flex-col bg-bg">
      <Header />

      <main id="main-content" className="flex-1">
        {/* ── Hero ─────────────────────────────────────────────── */}
        <section className="relative bg-[#0A1628] overflow-hidden">
          <div className="absolute inset-0 opacity-[0.04] pointer-events-none">
            <svg className="w-full h-full" preserveAspectRatio="none">
              <defs>
                <pattern id="sitemap-grid" width="48" height="48" patternUnits="userSpaceOnUse">
                  <path d="M 48 0 L 0 0 0 48" fill="none" stroke="white" strokeWidth="0.6" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#sitemap-grid)" />
            </svg>
          </div>
          <div className="absolute top-1/4 right-[8%] w-[26rem] h-[26rem] bg-[#4F46E5]/20 rounded-full blur-[120px] pointer-events-none" />
          <div className="absolute bottom-0 left-[4%] w-[18rem] h-[18rem] bg-[#1D4ED8]/15 rounded-full blur-[100px] pointer-events-none" />

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
            <Breadcrumb
              items={[{ label: 'Home', href: `/${country}` }, { label: 'HTML Sitemap' }]}
              className="mb-8 [&_a]:text-white/40 [&_a:hover]:text-white/80 [&_.text-text]:text-white/70"
            />

            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 bg-white/5 border border-white/10 rounded-full px-3.5 py-1.5 text-xs font-semibold text-white/50 mb-5">
                  <MapIcon className="w-3.5 h-3.5 text-orange" />
                  Full Site Index
                </div>
                <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-black text-white mb-4 leading-[1.1] tracking-tight">
                  HTML Sitemap
                </h1>
                <p className="text-white/50 text-sm sm:text-base max-w-xl leading-relaxed">
                  Every page on AeroTurbineSpare for{' '}
                  <span className="text-white/80 font-semibold">{countryName}</span> — parts
                  products, categories, industries, and knowledge base. Browse page by page.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-4 flex-shrink-0">
                <div className="flex gap-3">
                  {[
                    { value: sitemap.totalLinks.toLocaleString(), label: 'Links' },
                    { value: sitemap.totalPages.toLocaleString(), label: 'Pages' },
                  ].map(({ value, label }) => (
                    <div
                      key={label}
                      className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 backdrop-blur-sm"
                    >
                      <div className="text-lg font-black text-white leading-none">{value}</div>
                      <div className="text-[10px] text-white/40 uppercase tracking-wider mt-0.5">
                        {label}
                      </div>
                    </div>
                  ))}
                </div>
                <CountrySelect value={country} />
              </div>
            </div>

            {/* Section jump chips */}
            <div className="mt-8 flex flex-wrap gap-2">
              {sitemap.sections.map((s) => {
                const Icon = SECTION_ICON[s.key];
                const active = groups.some((g) => g.key === s.key);
                return (
                  <Link
                    key={s.key}
                    href={buildHref(s.startPage)}
                    className={cn(
                      'inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors',
                      active
                        ? 'bg-orange text-white border-orange'
                        : 'bg-white/5 text-white/60 border-white/10 hover:bg-white/10 hover:text-white/90',
                    )}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {s.title}
                    <span className={cn('tabular-nums', active ? 'text-white/70' : 'text-white/35')}>
                      {s.count.toLocaleString()}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* ── Links ────────────────────────────────────────────── */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <div className="flex items-baseline justify-between gap-4 mb-8">
            <h2 className="text-sm font-semibold text-text">
              Showing <span className="text-navy font-black">{rangeStart.toLocaleString()}</span>
              {'–'}
              <span className="text-navy font-black">{rangeEnd.toLocaleString()}</span> of{' '}
              <span className="text-navy font-black">{sitemap.totalLinks.toLocaleString()}</span> links
            </h2>
            <span className="text-xs text-text-muted tabular-nums hidden sm:block">
              Page {page} of {sitemap.totalPages}
            </span>
          </div>

          <div className="space-y-9">
            {groups.map((group) => {
              const meta = sectionMeta.get(group.key);
              const Icon = SECTION_ICON[group.key];
              return (
                <section key={group.key} aria-labelledby={`sec-${group.key}`}>
                  <div className="flex items-center gap-3 mb-4 pb-3 border-b border-slate-200">
                    <div className="w-9 h-9 rounded-lg bg-orange/10 text-orange flex items-center justify-center flex-shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <h3 id={`sec-${group.key}`} className="text-base font-bold text-navy leading-tight">
                        {meta?.title ?? group.key}
                      </h3>
                      {meta?.description && (
                        <p className="text-xs text-text-muted truncate">{meta.description}</p>
                      )}
                    </div>
                  </div>

                  <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-0.5">
                    {group.links.map((link) => (
                      <li key={link.href} className="min-w-0">
                        <Link
                          href={link.href}
                          className="group flex items-center gap-2 py-1.5 text-sm text-text-muted hover:text-orange transition-colors"
                        >
                          <span className="w-1 h-1 rounded-full bg-silver-dark group-hover:bg-orange flex-shrink-0 transition-colors" />
                          <span className="truncate">{link.label}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </div>

          {/* ── Pagination ─────────────────────────────────────── */}
          {sitemap.totalPages > 1 && (
            <nav
              aria-label="Sitemap pagination"
              className="mt-12 flex items-center justify-center gap-1.5 flex-wrap"
            >
              <PageLink
                href={buildHref(1)}
                disabled={page === 1}
                label="First page"
                className="hidden sm:inline-flex"
              >
                <ChevronsLeft className="w-4 h-4" />
              </PageLink>
              <PageLink href={buildHref(page - 1)} disabled={page === 1} label="Previous page">
                <ChevronLeft className="w-4 h-4" />
              </PageLink>

              {windowPages.map((n, i) =>
                n === null ? (
                  <span key={`gap-${i}`} className="px-1.5 text-silver-dark select-none">
                    …
                  </span>
                ) : (
                  <Link
                    key={n}
                    href={buildHref(n)}
                    aria-current={n === page ? 'page' : undefined}
                    className={cn(
                      'inline-flex items-center justify-center min-w-9 h-9 px-2.5 rounded-lg text-sm font-semibold tabular-nums border transition-colors',
                      n === page
                        ? 'bg-navy text-white border-navy'
                        : 'bg-white text-text-muted border-slate-200 hover:border-orange hover:text-orange',
                    )}
                  >
                    {n}
                  </Link>
                ),
              )}

              <PageLink
                href={buildHref(page + 1)}
                disabled={page === sitemap.totalPages}
                label="Next page"
              >
                <ChevronRight className="w-4 h-4" />
              </PageLink>
              <PageLink
                href={buildHref(sitemap.totalPages)}
                disabled={page === sitemap.totalPages}
                label="Last page"
                className="hidden sm:inline-flex"
              >
                <ChevronsRight className="w-4 h-4" />
              </PageLink>
            </nav>
          )}
        </section>
      </main>

      <Footer />

      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: `/${country}` },
          { name: 'HTML Sitemap', url: '/sitemap-html' },
        ]}
      />
    </div>
  );
}

function PageLink({
  href,
  disabled,
  label,
  className,
  children,
}: {
  href: string;
  disabled?: boolean;
  label: string;
  className?: string;
  children: ReactNode;
}) {
  const base =
    'inline-flex items-center justify-center min-w-9 h-9 px-2.5 rounded-lg text-sm font-semibold border transition-colors';

  if (disabled) {
    return (
      <span
        aria-disabled="true"
        aria-label={label}
        className={cn(base, 'bg-slate-100 text-silver-dark border-slate-200 cursor-not-allowed', className)}
      >
        {children}
      </span>
    );
  }

  return (
    <Link
      href={href}
      aria-label={label}
      className={cn(base, 'bg-white text-text-muted border-slate-200 hover:border-orange hover:text-orange', className)}
    >
      {children}
    </Link>
  );
}
