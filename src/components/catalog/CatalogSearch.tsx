'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowRight, Loader2, Package, Search, Tag, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface SearchCategoryOption {
  slug: string;
  name: string;
  short: string;
}

interface SuggestionProduct {
  id: string;
  slug: string;
  title: string;
  partNumber: string;
  brand: string;
  type: string;
}

interface SuggestionEntity {
  slug: string;
  name: string;
  count: number;
}

interface SearchResponse {
  query: string;
  products: SuggestionProduct[];
  brands: SuggestionEntity[];
  categories: SuggestionEntity[];
}

interface CatalogSearchProps {
  /** Where the plain search form submits, e.g. `/products`. */
  basePath?: string;
  categories?: SearchCategoryOption[];
  defaultSearch?: string;
  defaultCategory?: string;
  variant?: 'hero' | 'inline';
  placeholder?: string;
  /** Hide the category dropdown (brand/category pages already scope results). */
  showCategory?: boolean;
  className?: string;
}

export default function CatalogSearch({
  basePath = '/products',
  categories = [],
  defaultSearch = '',
  defaultCategory = '',
  variant = 'hero',
  placeholder = 'Search by part number, NSN, CAGE or description…',
  showCategory = true,
  className,
}: CatalogSearchProps) {
  const router = useRouter();
  const [value, setValue] = useState(defaultSearch);
  const [category, setCategory] = useState(defaultCategory);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SearchResponse | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const [prevDefaults, setPrevDefaults] = useState({
    search: defaultSearch,
    category: defaultCategory,
  });

  // Keep the inputs in sync when the page navigates to a new URL without remounting.
  if (defaultSearch !== prevDefaults.search || defaultCategory !== prevDefaults.category) {
    if (defaultSearch !== prevDefaults.search) setValue(defaultSearch);
    if (defaultCategory !== prevDefaults.category) setCategory(defaultCategory);
    setPrevDefaults({ search: defaultSearch, category: defaultCategory });
  }

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  useEffect(() => {
    const query = value.replace(/\s+/g, ' ').trim();
    if (query.length < 2) return;

    const controller = new AbortController();
    const timer = setTimeout(() => {
      setLoading(true);
      fetch(`/api/catalog/search?q=${encodeURIComponent(query)}`, {
        signal: controller.signal,
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data: SearchResponse | null) => {
          if (!data) return;
          setResults(data);
          setOpen(true);
        })
        .catch(() => {
          /* aborted or offline — keep the last results */
        })
        .finally(() => setLoading(false));
    }, 250);

    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [value]);

  const submit = (event?: React.FormEvent) => {
    event?.preventDefault();
    const params = new URLSearchParams();
    if (value.trim()) params.set('search', value.trim());
    if (showCategory && category) params.set('category', category);
    const query = params.toString();
    setOpen(false);
    router.push(query ? `${basePath}?${query}` : basePath);
  };

  const normalizedQuery = value.replace(/\s+/g, ' ').trim();
  const visibleResults = results && results.query === normalizedQuery ? results : null;
  const total = visibleResults
    ? visibleResults.products.length + visibleResults.brands.length + visibleResults.categories.length
    : 0;

  return (
    <div ref={boxRef} className={cn('relative w-full', className)}>
      <form
        onSubmit={submit}
        role="search"
        className={cn(
          'flex w-full overflow-hidden rounded-xl bg-white text-navy shadow-lg shadow-black/10',
          variant === 'hero' ? 'min-h-12 md:h-12' : 'h-11 border border-silver',
        )}
      >
        {showCategory && categories.length > 0 && (
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            aria-label="Filter by category"
            className="hidden h-12 max-w-[190px] cursor-pointer border-r border-silver bg-white px-4 text-[12px] font-bold outline-none sm:block"
          >
            <option value="">All Categories</option>
            {categories.map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.short}
              </option>
            ))}
          </select>
        )}

        <div className="relative flex min-w-0 flex-1 items-center">
          <Search className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={value}
            onChange={(event) => {
              setValue(event.target.value);
              setOpen(true);
            }}
            onFocus={() => value.trim().length >= 2 && setOpen(true)}
            onKeyDown={(event) => {
              if (event.key === 'Escape') setOpen(false);
            }}
            placeholder={placeholder}
            aria-label="Search the product range"
            autoComplete="off"
            className="h-full w-full bg-transparent py-3 pl-9 pr-8 text-[13px] text-navy outline-none placeholder:text-slate-400"
          />
          {value && (
            <button
              type="button"
              onClick={() => {
                setValue('');
                setResults(null);
                setOpen(false);
              }}
              aria-label="Clear search"
              className="absolute right-2 rounded-full p-1 text-slate-400 hover:text-navy"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <button
          type="submit"
          className="flex w-12 shrink-0 items-center justify-center bg-orange text-white transition hover:bg-brand-dark md:w-16"
          aria-label="Search"
        >
          {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Search className="h-5 w-5" />}
        </button>
      </form>

      {open && value.trim().length >= 2 && (
        <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 max-h-[70vh] overflow-y-auto rounded-xl border border-silver bg-white p-2 text-left shadow-2xl">
          {loading && !visibleResults && (
            <div className="flex items-center gap-2 px-3 py-4 text-xs text-text-muted">
              <Loader2 className="h-4 w-4 animate-spin" /> Searching the product range…
            </div>
          )}

          {visibleResults && total === 0 && (
            <div className="px-3 py-4 text-xs text-text-muted">
              No product match for “{visibleResults.query}”.{' '}
              <Link href={`/rfq?partNumber=${encodeURIComponent(visibleResults.query)}`} className="font-bold text-orange">
                Ask our team to source it →
              </Link>
            </div>
          )}

          {visibleResults && visibleResults.products.length > 0 && (
            <div className="pb-1">
              <p className="px-3 pb-1 pt-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Parts
              </p>
              {visibleResults.products.map((product) => (
                <Link
                  key={product.id}
                  href={`/products/${product.slug || product.id}`}
                  onClick={() => setOpen(false)}
                  className="flex items-start gap-3 rounded-lg px-3 py-2 transition hover:bg-slate-50"
                >
                  <Package className="mt-0.5 h-4 w-4 shrink-0 text-orange" />
                  <span className="min-w-0">
                    <span className="block truncate text-xs font-bold text-navy">
                      {product.partNumber} — {product.title}
                    </span>
                    <span className="mt-0.5 block truncate text-[10px] text-slate-500">
                      {product.brand} · {product.type}
                    </span>
                  </span>
                  <ArrowRight className="ml-auto mt-1 h-3.5 w-3.5 shrink-0 text-slate-300" />
                </Link>
              ))}
            </div>
          )}

          {visibleResults && (visibleResults.categories.length > 0 || visibleResults.brands.length > 0) && (
            <div className="border-t border-silver pt-1">
              {visibleResults.categories.length > 0 && (
                <>
                  <p className="px-3 pb-1 pt-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Categories
                  </p>
                  {visibleResults.categories.map((item) => (
                    <Link
                      key={item.slug}
                      href={`/categories/${item.slug}`}
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-3 rounded-lg px-3 py-2 text-xs font-semibold text-navy transition hover:bg-slate-50"
                    >
                      <Tag className="h-3.5 w-3.5 text-slate-400" />
                      <span className="truncate">{item.name}</span>
                      <span className="ml-auto text-[10px] text-slate-400">{item.count}</span>
                    </Link>
                  ))}
                </>
              )}
              {visibleResults.brands.length > 0 && (
                <>
                  <p className="px-3 pb-1 pt-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Brands
                  </p>
                  {visibleResults.brands.map((item) => (
                    <Link
                      key={item.slug}
                      href={`/brands/${item.slug}`}
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-3 rounded-lg px-3 py-2 text-xs font-semibold text-navy transition hover:bg-slate-50"
                    >
                      <span className="flex h-4 w-4 items-center justify-center rounded bg-slate-100 text-[9px] font-black text-slate-500">
                        {item.name.charAt(0)}
                      </span>
                      <span className="truncate">{item.name}</span>
                      <span className="ml-auto text-[10px] text-slate-400">{item.count}</span>
                    </Link>
                  ))}
                </>
              )}
            </div>
          )}

          {visibleResults && total > 0 && (
            <button
              type="button"
              onClick={() => submit()}
              className="mt-1 flex w-full items-center justify-center gap-2 rounded-lg bg-navy px-3 py-2.5 text-xs font-bold text-white transition hover:bg-navy-light"
            >
              View all results for “{visibleResults.query}” <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
