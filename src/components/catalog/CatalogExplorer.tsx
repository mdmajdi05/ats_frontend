'use client';

import { useEffect, useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Filter,
  Grid2X2,
  Heart,
  Layers,
  List,
  Package,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import QuerySourceCard from './QuerySourceCard';


export interface ListingProduct {
  id: string;
  slug: string;
  title: string;
  partNumber: string;
  brand: string;
  brandSlug: string;
  type: string;
  typeCode: string;
  category: string;
  categoryName: string;
  condition: string;
  stock: string;
  image: string;
  nsn: string;
  cage: string;
}

export interface ListingTile {
  slug: string;
  name: string;
  count: number;
  href: string;
  image?: string;
}

export interface ListingFacetOption {
  value: string;
  label: string;
  count: number;
}

export interface ListingFacet {
  label: string;
  /** Query-string key, e.g. `brand`, `category`, `type`. */
  param: string;
  options: ListingFacetOption[];
  selected: string[];
  /** Collapse long option lists behind "Show more" (default: 5). */
  preview?: number;
}

interface CatalogExplorerProps {
  basePath: string;
  entityName: string;
  entityShort: string;
  overview: string;
  overviewTitle?: string;
  totalCount: number;
  products: ListingProduct[];
  totalMatches: number;
  page: number;
  pageCount: number;
  perPage: number;
  facets: ListingFacet[];
  tiles?: ListingTile[];
  search: string;
  sort: string;
  resultsTitle: string;
  showBrand?: boolean;
  helpTitle?: string;
  helpText?: string;
  fallbackBrand?: string;
}

interface HrefOptions {
  params?: Record<string, string[]>;
  search?: string;
  sort?: string;
  page?: number;
}

function quoteHref(id: string) {
  return `https://mail.google.com/mail/?view=cm&fs=1&to=sales@aeroturbinespare.com&su=Request-For-Quote&body=partId=${encodeURIComponent(id)}`;
}



export default function CatalogExplorer({
  basePath,
  entityName,
  entityShort,
  overview,
  overviewTitle = 'Category Overview',
  totalCount,
  products,
  totalMatches,
  page,
  pageCount,
  perPage,
  facets,
  tiles = [],
  search,
  sort,
  resultsTitle,
  showBrand = true,
  helpTitle = 'Need Help Finding the Right Part?',
  helpText,
  fallbackBrand,
}: CatalogExplorerProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [searchInput, setSearchInput] = useState(search);
  const [typedSearch, setTypedSearch] = useState(false);
  const [view, setView] = useState<'grid' | 'table'>('grid');
  const [favorites, setFavorites] = useState<string[]>([]);
  const [expandedFacets, setExpandedFacets] = useState<Record<string, boolean>>({});
  const [collapsedFacets, setCollapsedFacets] = useState<Record<string, boolean>>({});
  const [mobileFilters, setMobileFilters] = useState(false);

  // Keep the typed search in sync when the page navigates to a new URL without remounting.
  const [prevSearch, setPrevSearch] = useState(search);
  if (search !== prevSearch) {
    setSearchInput(search);
    setPrevSearch(search);
  }

  const filtersActive =
    facets.some((facet) => facet.selected.length > 0) || search.length > 0;

  const buildHref = (options: HrefOptions = {}) => {
    const nextSearch = options.search ?? search;
    const nextSort = options.sort ?? sort;
    const nextPage = options.page ?? page;

    const params = new URLSearchParams();
    if (nextSearch) params.set('search', nextSearch);
    for (const facet of facets) {
      const values = options.params?.[facet.param] ?? facet.selected;
      values.forEach((value) => params.append(facet.param, value));
    }
    if (nextSort && nextSort !== 'relevance') params.set('sort', nextSort);
    if (nextPage > 1) params.set('page', String(nextPage));

    const queryString = params.toString();
    return queryString ? `${basePath}?${queryString}` : basePath;
  };

  const navigate = (href: string) => {
    startTransition(() => {
      router.push(href, { scroll: false });
    });
  };

  const toggleFacet = (facet: ListingFacet, value: string) => {
    const next = facet.selected.includes(value)
      ? facet.selected.filter((item) => item !== value)
      : [...facet.selected, value];
    navigate(buildHref({ params: { [facet.param]: next }, page: 1 }));
  };

  const submitSearch = (value: string) => {
    navigate(buildHref({ search: value.trim(), page: 1 }));
  };

  // Live filtering as the visitor types (debounced).
  useEffect(() => {
    if (!typedSearch) return;
    const value = searchInput.trim();
    if (value === search) return;

    const timer = setTimeout(() => {
      const params = new URLSearchParams();
      if (value) params.set('search', value);
      for (const facet of facets) {
        facet.selected.forEach((item) => params.append(facet.param, item));
      }
      if (sort && sort !== 'relevance') params.set('sort', sort);
      const queryString = params.toString();
      startTransition(() => {
        router.replace(queryString ? `${basePath}?${queryString}` : basePath, {
          scroll: false,
        });
      });
    }, 350);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput, typedSearch]);

  const toggleFavorite = (id: string) => {
    setFavorites((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  };

  const rangeStart = totalMatches === 0 ? 0 : (page - 1) * perPage + 1;
  const rangeEnd = totalMatches === 0 ? 0 : rangeStart + products.length - 1;

  const paginationPages = (() => {
    const window = 2;
    const pages: (number | '...')[] = [];
    const push = (value: number | null) => {
      if (value === null) {
        if (pages[pages.length - 1] !== '...') pages.push('...');
      } else if (value >= 1 && value <= pageCount) {
        pages.push(value);
      }
    };
    push(1);
    for (let item = Math.max(2, page - window); item <= Math.min(pageCount - 1, page + window); item++) {
      push(item);
    }
    if (page - window > 2) pages.splice(1, 0, '...');
    if (page + window < pageCount - 1) pages.splice(pages.length - 1, 0, '...');
    if (pages.length > 0 && pages[pages.length - 1] !== pageCount) pages.push(pageCount);
    const seen = new Set<string | number>();
    return pages.filter((item) => {
      const key = item === '...' ? '...' : String(item);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  })();

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-14 sm:px-6 lg:px-10">
      <div className="grid grid-cols-1 gap-6 py-7 lg:grid-cols-[288px_minmax(0,1fr)]">
        {/* ── Filters ─────────────────────────────────────────── */}
        <aside className={cn('space-y-4', mobileFilters ? 'block' : 'hidden lg:block')}>
          <div className="rounded-2xl border border-silver bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2.5">
              <SlidersHorizontal className="h-5 w-5 text-orange" />
              <h2 className="text-sm font-bold text-navy">{overviewTitle}</h2>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-text-muted">{overview}</p>
            <div className="mt-4 flex items-center gap-3 rounded-xl bg-orange/5 px-4 py-3">
              <Layers className="h-5 w-5 text-orange" />
              <p className="text-base font-extrabold text-navy">
                {totalCount.toLocaleString('en-US')} Parts
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-silver bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-orange" />
                <h2 className="text-sm font-bold text-navy">Filter Products</h2>
              </div>
              {filtersActive && (
                <Link href={basePath} className="text-[11px] font-semibold text-orange underline">
                  Clear all
                </Link>
              )}
            </div>

            <form
              onSubmit={(event) => {
                event.preventDefault();
                submitSearch(searchInput);
              }}
              className="mb-5 flex items-center rounded-xl border border-silver bg-bg px-3 py-2.5"
            >
              <Search className="h-4 w-4 shrink-0 text-slate-400" />
              <input
                value={searchInput}
                onChange={(event) => {
                  setSearchInput(event.target.value);
                  setTypedSearch(true);
                }}
                placeholder={`Search within ${entityShort}…`}
                aria-label={`Search within ${entityName}`}
                className="ml-2 w-full bg-transparent text-xs outline-none"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput('');
                    setTypedSearch(false);
                    if (search) navigate(buildHref({ search: '', page: 1 }));
                  }}
                  aria-label="Clear search"
                  className="shrink-0 text-slate-400 hover:text-navy"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </form>

            {facets.map((facet) => {
              if (facet.options.length === 0) return null;
              const preview = facet.preview ?? 5;
              const expanded = expandedFacets[facet.param];
              const collapsed = collapsedFacets[facet.param];
              const options = expanded ? facet.options : facet.options.slice(0, preview);

              return (
                <div
                  key={facet.param}
                  className="border-t border-silver pt-4 first:border-t-0 first:pt-0 [&+&]:mt-4"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setCollapsedFacets((current) => ({
                        ...current,
                        [facet.param]: !current[facet.param],
                      }))
                    }
                    aria-expanded={!collapsed}
                    className="flex w-full items-center justify-between text-xs font-bold text-navy"
                  >
                    {facet.label}
                    {collapsed ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
                  </button>

                  {!collapsed && (
                    <div className="mt-3 space-y-2">
                      {options.map((option) => (
                        <label
                          key={option.value}
                          className="flex cursor-pointer items-start gap-2 text-[11px] text-text"
                        >
                          <input
                            type="checkbox"
                            checked={facet.selected.includes(option.value)}
                            onChange={() => toggleFacet(facet, option.value)}
                            className="mt-0.5 h-3.5 w-3.5 accent-orange"
                          />
                          <span className="leading-snug">{option.label}</span>
                          <span className="ml-auto shrink-0 text-slate-400">
                            ({option.count.toLocaleString('en-US')})
                          </span>
                        </label>
                      ))}
                      {facet.options.length > preview && (
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedFacets((current) => ({
                              ...current,
                              [facet.param]: !current[facet.param],
                            }))
                          }
                          className="text-[11px] font-bold text-orange"
                        >
                          {expanded ? '− Show less' : '+ Show more'}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="rounded-2xl bg-gradient-to-br from-navy to-navy-light p-5 text-white shadow-md">
            <div className="flex items-start gap-3">
              <div>
                <h3 className="text-sm font-bold leading-tight">{helpTitle}</h3>
                <p className="mt-2 text-[11px] leading-relaxed text-white/70">
                  {helpText || `Our ${entityShort} specialists are ready to help you source the right component.`}
                </p>
                <Link
                  href="https://mail.google.com/mail/?view=cm&fs=1&to=sales@aeroturbinespare.com" target='_blank'
                  className="mt-4 inline-flex items-center gap-2 rounded-full bg-orange px-4 py-2 text-[11px] font-bold text-white transition hover:bg-brand-dark"
                >
                  Request a Quote <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </aside>

        {/* ── Listing ─────────────────────────────────────────── */}
        <section className="min-w-0">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-extrabold tracking-tight text-navy md:text-2xl">
                Explore <span className="text-orange">{entityName}</span>
              </h2>
              <div className="mt-2 h-1 w-14 rounded-full bg-orange" />
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileFilters((value) => !value)}
                className="flex items-center gap-2 rounded-xl border border-silver bg-white px-3 py-2 text-xs font-bold text-text lg:hidden"
                aria-expanded={mobileFilters}
              >
                <Filter className="h-3.5 w-3.5" /> Filters
              </button>
              <div className="flex rounded-xl border border-silver bg-white p-1 shadow-sm">
                <button
                  type="button"
                  onClick={() => setView('grid')}
                  aria-pressed={view === 'grid'}
                  className={cn(
                    'flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-bold',
                    view === 'grid' ? 'bg-navy text-white' : 'text-text-muted',
                  )}
                >
                  <Grid2X2 className="h-3.5 w-3.5" /> Grid
                </button>
                <button
                  type="button"
                  onClick={() => setView('table')}
                  aria-pressed={view === 'table'}
                  className={cn(
                    'flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-bold',
                    view === 'table' ? 'bg-navy text-white' : 'text-text-muted',
                  )}
                >
                  <List className="h-3.5 w-3.5" /> Table
                </button>
              </div>
            </div>
          </div>

          {tiles.length > 0 && (
            <div className="mb-7 grid grid-cols-2 gap-2.5 sm:grid-cols-[repeat(auto-fill,minmax(min(100%,8.5rem),11rem))] sm:justify-start">
              {tiles.map((tile) => (
                <Link
                  key={tile.slug}
                  href={tile.href}
                  className="group flex min-h-[132px] flex-col rounded-xl border border-silver bg-white p-3 text-left transition hover:-translate-y-1 hover:border-orange/40 hover:shadow-lg"
                >
                  {/* Title: top left */}
                  <span className="text-[11px] font-bold leading-tight text-navy">{tile.name}</span>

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
                  <span className="text-[10px] text-text-muted">
                    {tile.count.toLocaleString('en-US')} {tile.count === 1 ? 'part' : 'parts'}
                  </span>
                </Link>
              ))}
            </div>
          )}

          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold text-navy">{resultsTitle}</h2>
              <div className="mt-2 h-1 w-14 rounded-full bg-orange" />
              <p className="mt-2 text-[11px] text-text-muted" aria-live="polite">
                Showing <b>{rangeStart}–{rangeEnd}</b> of{' '}
                {totalMatches.toLocaleString('en-US')} {totalMatches === 1 ? 'part' : 'parts'}
              </p>
            </div>
            <label className="whitespace-nowrap text-[11px] text-text-muted">
              Sort by:{' '}
              <select
                value={sort}
                onChange={(event) => navigate(buildHref({ sort: event.target.value, page: 1 }))}
                aria-label="Sort products"
                className="ml-1 rounded-lg border border-silver bg-white px-2.5 py-2 text-[11px] text-navy"
              >
                <option value="relevance">Relevance</option>
                <option value="part">Part number: A–Z</option>
                <option value="name">Description: A–Z</option>
                {showBrand && <option value="brand">Brand: A–Z</option>}
              </select>
            </label>
          </div>

          {filtersActive && (
            <div className="mb-4 flex flex-wrap items-center gap-2">
              {facets.flatMap((facet) =>
                facet.selected.map((value) => {
                  const option = facet.options.find((item) => item.value === value);
                  return (
                    <Link
                      key={`${facet.param}-${value}`}
                      href={buildHref({
                        params: {
                          [facet.param]: facet.selected.filter((item) => item !== value),
                        },
                        page: 1,
                      })}
                      className="inline-flex items-center gap-1.5 rounded-full bg-orange/10 px-3 py-1.5 text-[11px] font-semibold text-orange hover:bg-orange/15"
                    >
                      {option?.label || value} <X className="h-3 w-3" />
                    </Link>
                  );
                }),
              )}
              {search && (
                <Link
                  href={buildHref({ search: '', page: 1 })}
                  className="inline-flex items-center gap-1.5 rounded-full bg-orange/10 px-3 py-1.5 text-[11px] font-semibold text-orange hover:bg-orange/15"
                >
                  “{search}” <X className="h-3 w-3" />
                </Link>
              )}
              <Link href={basePath} className="inline-flex items-center gap-1 text-[11px] font-bold text-red-500">
                <RotateCcw className="h-3 w-3" /> Reset
              </Link>
            </div>
          )}

          <div className={isPending ? 'opacity-60 transition-opacity' : 'transition-opacity'}>
            {products.length === 0 ? (
              search ? (
                <div>
                  <QuerySourceCard query={search} brand={fallbackBrand} />
                  <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                    <Link
                      href={basePath}
                      className="rounded-lg bg-navy px-5 py-2.5 text-xs font-bold text-white hover:bg-navy-light"
                    >
                      Clear all filters
                    </Link>
                    <Link
                      href={basePath}
                      className="rounded-lg border border-silver-dark px-5 py-2.5 text-xs font-bold text-navy hover:border-orange/40"
                    >
                      Browse the full product range
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-silver-dark bg-white p-10 text-center">
                  <Search className="mx-auto h-9 w-9 text-slate-300" />
                  <h3 className="mt-4 text-lg font-bold text-navy">No product match found</h3>
                  <p className="mx-auto mt-2 max-w-md text-sm text-text-muted">
                    Try changing your filters, or browse the full product range.
                  </p>
                  <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                    <Link
                      href={basePath}
                      className="rounded-lg bg-navy px-5 py-2.5 text-xs font-bold text-white hover:bg-navy-light"
                    >
                      Clear all filters
                    </Link>
                  </div>
                </div>
              )
            ) : (
              <>
                {search && (
                  <QuerySourceCard query={search} brand={fallbackBrand} compact />
                )}
                {view === 'grid' ? (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-[repeat(auto-fill,minmax(min(100%,15rem),17.5rem))] sm:justify-start">
                    {products.map((product) => (
                      <article
                        key={product.id}
                        className="group relative flex min-h-[250px] flex-col rounded-2xl border border-silver bg-white p-3 shadow-sm transition hover:-translate-y-1 hover:border-orange/40 hover:shadow-lg"
                      >
                        <button
                          type="button"
                          onClick={() => toggleFavorite(product.id)}
                          aria-label={favorites.includes(product.id) ? 'Remove from shortlist' : 'Add to shortlist'}
                          aria-pressed={favorites.includes(product.id)}
                          className="absolute right-3 top-3 z-10 rounded-full border border-silver bg-white p-1.5 text-slate-400 shadow-sm hover:text-red-500"
                        >
                          <Heart
                            className={cn('h-4 w-4', favorites.includes(product.id) && 'text-red-500')}
                            fill={favorites.includes(product.id) ? '#ef4444' : 'none'}
                          />
                        </button>

                        <Link
                          href={`/products/${product.slug || product.id}`}
                          className="flex h-[118px] w-full items-center justify-center overflow-hidden rounded-xl bg-bg"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-package preview-icon"><path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z" /><path d="M12 22V12" /><polyline points="3.29 7 12 12 20.71 7" /><path d="m7.5 4.27 9 5.15" /></svg>
                        </Link>

                        <div className="flex min-w-0 flex-1 flex-col px-1">
                          <Link href={`/products/${product.slug || product.id}`}>
                            <h3 className="mt-2 line-clamp-2 min-h-[34px] pr-5 text-xs font-extrabold leading-relaxed text-navy hover:text-orange">
                              {product.title}
                            </h3>
                          </Link>
                          <p className="mt-1 truncate font-mono text-[11px] text-text-muted">
                            {product.partNumber}
                          </p>
                          {showBrand && (
                            <div className="mt-2">
                              <Link
                                href={`/brands/${product.brandSlug}`}
                                className="inline-flex max-w-full truncate rounded-md border border-orange/20 bg-orange/5 px-2 py-0.5 text-[10px] font-semibold text-orange hover:border-orange/40"
                              >
                                {product.brand}
                              </Link>
                            </div>
                          )}
                          <p className="mt-1.5 truncate text-[10px] text-slate-400">
                            {product.categoryName} · {product.condition}
                          </p>
                          <div className="mt-2 flex items-center gap-1 text-[10px] font-semibold text-emerald-600">
                            <CheckCircle2 className="h-3 w-3" />
                            {product.stock === 'In Stock' ? 'In stock' : 'Available on request'}
                          </div>
                          <div className="mt-2 flex gap-1.5">
                            <Link
                              href={`/products/${product.slug || product.id}`}
                              className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-orange py-2 text-[10px] font-bold text-orange transition hover:bg-orange hover:text-white"
                            >
                              View <ArrowRight className="h-3 w-3" />
                            </Link>
                            <Link
                              href={`https://mail.google.com/mail/?view=cm&fs=1&to=sales@aeroturbinespare.com&su=${product.title}`}
                              target='_blank'
                              className="flex-1 rounded-lg bg-navy py-2 text-center text-[10px] font-bold text-white transition hover:bg-navy-light"
                            >
                              Quote
                            </Link>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className="relative overflow-x-auto rounded-2xl border border-silver bg-white shadow-sm">
                    <table className="w-full min-w-[880px] border-collapse text-left text-xs">
                      <caption className="sr-only">
                        {entityName} part numbers with part type, condition, availability and links to request a quote.
                      </caption>
                      <thead className="bg-bg text-[10px] uppercase tracking-wider text-text-muted">
                        <tr>
                          <th scope="col" className="sticky left-0 z-10 border-r border-silver bg-bg px-4 py-3 font-bold">
                            Part Number
                          </th>
                          <th scope="col" className="px-4 py-3 font-bold">Description</th>
                          {showBrand && <th scope="col" className="px-4 py-3 font-bold">Brand</th>}
                          <th scope="col" className="px-4 py-3 font-bold">Type</th>
                          <th scope="col" className="px-4 py-3 font-bold">Condition</th>
                          <th scope="col" className="px-4 py-3 font-bold">Availability</th>
                          <th scope="col" className="px-4 py-3 text-right font-bold">
                            <span className="sr-only">Actions</span>
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-silver">
                        {products.map((product) => (
                          <tr key={product.id} className="group align-middle transition hover:bg-bg">
                            <td className="sticky left-0 z-[1] whitespace-nowrap border-r border-silver bg-white px-4 py-3 font-mono text-[11px] font-semibold text-navy group-hover:bg-bg">
                              <Link href={`/products/${product.slug || product.id}`} className="hover:text-orange">
                                {product.partNumber}
                              </Link>
                            </td>
                            <td className="px-4 py-3">
                              <Link href={`/products/${product.slug || product.id}`} className="font-semibold text-navy hover:text-orange">
                                {product.title}
                              </Link>
                              <span className="mt-0.5 block text-[10px] text-slate-400">
                                NSN {product.nsn} · CAGE {product.cage}
                              </span>
                            </td>
                            {showBrand && (
                              <td className="whitespace-nowrap px-4 py-3">
                                <Link
                                  href={`/brands/${product.brandSlug}`}
                                  className="inline-flex rounded-md border border-orange/20 bg-orange/5 px-2 py-0.5 text-[10px] font-semibold text-orange hover:border-orange/40"
                                >
                                  {product.brand}
                                </Link>
                              </td>
                            )}
                            <td className="whitespace-nowrap px-4 py-3 text-text-muted">{product.type}</td>
                            <td className="whitespace-nowrap px-4 py-3 text-text-muted">{product.condition}</td>
                            <td className="whitespace-nowrap px-4 py-3">
                              <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-emerald-600">
                                <CheckCircle2 className="h-3 w-3" />
                                {product.stock}
                              </span>
                            </td>
                            <td className="whitespace-nowrap px-4 py-3">
                              <div className="flex items-center justify-end gap-1.5">
                                <Link
                                  href={quoteHref(product.id)}
                                  className="rounded-md bg-navy px-2.5 py-1.5 text-[10px] font-bold text-white hover:bg-navy-light"
                                >
                                  Quote
                                </Link>
                                <Link
                                  href={`/products/${product.slug || product.id}`}
                                  className="inline-flex items-center gap-1 rounded-md border border-silver-dark px-2.5 py-1.5 text-[10px] font-bold text-navy hover:border-orange/40"
                                >
                                  View <ArrowRight className="h-3 w-3" />
                                </Link>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}
          </div>

          {pageCount > 1 && (
            <nav className="mt-7 flex flex-wrap items-center justify-center gap-1.5" aria-label="Pagination">
              {page > 1 && (
                <Link
                  href={buildHref({ page: page - 1 })}
                  className="inline-flex h-8 items-center justify-center rounded-lg border border-silver bg-white px-2.5 text-[11px] font-bold text-text-muted hover:border-orange/40 hover:text-navy"
                >
                  ← Previous
                </Link>
              )}
              {paginationPages.map((item) =>
                item === '...' ? (
                  <span
                    key="ellipsis"
                    className="inline-flex h-8 min-w-8 items-center justify-center rounded-lg border border-silver bg-white px-2 text-[11px] font-bold text-text-muted"
                  >
                    …
                  </span>
                ) : (
                  <Link
                    key={item}
                    href={buildHref({ page: item })}
                    aria-current={item === page ? 'page' : undefined}
                    className={cn(
                      'inline-flex h-8 min-w-8 items-center justify-center rounded-lg border px-2 text-[11px] font-bold',
                      item === page
                        ? 'border-navy bg-navy text-white'
                        : 'border-silver bg-white text-text-muted hover:border-orange/40 hover:text-navy',
                    )}
                  >
                    {item}
                  </Link>
                ),
              )}
              {page < pageCount && (
                <Link
                  href={buildHref({ page: page + 1 })}
                  className="inline-flex h-8 items-center justify-center rounded-lg border border-silver bg-white px-2.5 text-[11px] font-bold text-text-muted hover:border-orange/40 hover:text-navy"
                >
                  Next →
                </Link>
              )}
            </nav>
          )}
        </section>

      </div>
    </div>
  );
}