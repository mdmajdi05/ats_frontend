'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Mail, MessageCircle, Search, X } from 'lucide-react';
import { SITE_EMAIL, SITE_PHONE_WHATSAPP } from '@/lib/constants';

export interface NotFoundProduct {
  id: string;
  slug: string;
  title: string;
  partNumber: string;
  brand: string;
  category: string;
  categoryName: string;
  type: string;
  image: string;
  keywords?: string;
}

export interface NotFoundBrand {
  name: string;
  slug: string;
  count: number;
}

export interface NotFoundCategory {
  name: string;
  slug: string;
  short: string;
  description: string;
  count: number;
}

interface NotFoundExplorerProps {
  products: NotFoundProduct[];
  featured: NotFoundProduct[];
  brands: NotFoundBrand[];
  categories: NotFoundCategory[];
}

/* ── Fuzzy matching (Dice coefficient over character bigrams) ────────── */

const normalize = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

function bigrams(value: string): string[] {
  const clean = normalize(value).replace(/\s+/g, '');
  const result: string[] = [];
  for (let index = 0; index < clean.length - 1; index += 1) {
    result.push(clean.slice(index, index + 2));
  }
  return result;
}

function diceCoefficient(a: string, b: string): number {
  const first = bigrams(a);
  const second = bigrams(b);
  if (first.length === 0 || second.length === 0) return 0;

  const counts = new Map<string, number>();
  for (const gram of first) counts.set(gram, (counts.get(gram) || 0) + 1);
  let intersection = 0;
  for (const gram of second) {
    const remaining = counts.get(gram) || 0;
    if (remaining > 0) {
      intersection += 1;
      counts.set(gram, remaining - 1);
    }
  }
  return (2 * intersection) / (first.length + second.length);
}

function scoreProduct(product: NotFoundProduct, rawQuery: string, categoryText = ''): number {
  const query = normalize(rawQuery);
  if (!query) return 0;

  const title = normalize(product.title);
  const brand = normalize(product.brand);
  const category = normalize(product.categoryName);
  const type = normalize(product.type);
  const part = normalize(product.partNumber);
  const keywords = normalize(product.keywords || '');
  const categoryDetail = normalize(categoryText);
  const haystack = `${title} ${brand} ${category} ${type} ${part} ${keywords} ${categoryDetail}`;
  const tokens = query.split(' ').filter(Boolean);
  const words = haystack.split(' ');

  let score = 0;
  if (part === query) score += 250;
  if (haystack.includes(query)) score += 120;
  if (brand === query) score += 80;
  if (category === query) score += 60;

  for (const token of tokens) {
    if (haystack.includes(token)) score += 15;
    else if (words.some((word) => word.startsWith(token) || token.startsWith(word))) score += 8;
  }

  score += Math.round(diceCoefficient(query, `${title} ${brand}`) * 40);
  score += Math.round(diceCoefficient(query, category) * 20);
  score += Math.round(diceCoefficient(query, part) * 30);
  return score;
}

function productMatchesQuery(product: NotFoundProduct, rawQuery: string, categoryText = ''): boolean {
  const query = normalize(rawQuery);
  if (!query) return false;
  const haystack = normalize(
    `${product.title} ${product.partNumber} ${product.brand} ${product.categoryName} ${product.type} ${product.keywords || ''} ${categoryText}`,
  );
  return haystack.includes(query);
}

/**
 * The reference-style 404 explorer: local fuzzy search over a small payload,
 * brand/category shortcuts, query-aware sourcing CTA and a graceful fallback.
 */
export default function NotFoundExplorer({
  products,
  featured,
  brands,
  categories,
}: NotFoundExplorerProps) {
  const [input, setInput] = useState('');
  const [query, setQuery] = useState('');

  const categoryTextBySlug = useMemo(() => {
    const map = new Map<string, string>();
    for (const category of categories) {
      map.set(category.slug, `${category.name} ${category.short} ${category.description}`);
    }
    return map;
  }, [categories]);

  const matches = useMemo(() => {
    const clean = query.trim();
    if (!clean) return [];
    return products
      .map((product) => ({
        product,
        score: scoreProduct(product, clean, categoryTextBySlug.get(product.category) || ''),
      }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 12)
      .map((entry) => entry.product);
  }, [products, query, categoryTextBySlug]);

  const exactCount = useMemo(() => {
    const clean = query.trim();
    if (!clean) return 0;
    return products.filter((product) =>
      productMatchesQuery(product, clean, categoryTextBySlug.get(product.category) || ''),
    ).length;
  }, [products, query, categoryTextBySlug]);

  const hasQuery = query.trim().length > 0;
  const showingFallback = hasQuery && matches.length === 0;
  const displayProducts = hasQuery && matches.length > 0 ? matches : featured;

  const search = (value: string) => {
    setInput(value);
    setQuery(value);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: document.body.scrollHeight * 0.15, behavior: 'smooth' });
    }
  };

  const clearSearch = () => {
    setInput('');
    setQuery('');
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setQuery(input);
  };

  const raw = query.trim();
  const enquiryHref = `https://mail.google.com/mail/?view=cm&fs=1&to=${SITE_EMAIL}?su=${encodeURIComponent(
    raw ? `Part enquiry: ${raw}` : 'Part enquiry from AeroTurbineSpare',
  )}&body=${encodeURIComponent(
    `Hello AeroTurbineSpare,\n\nI am looking for: ${raw || '[part number / description]'}\n\nPlease share availability, condition, documentation and lead time.\n`,
  )}`;
  const whatsappNumber = SITE_PHONE_WHATSAPP.replace(/\D/g, '');
  const whatsappHref = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    `Hi AeroTurbineSpare, I am looking for ${raw || 'a gas turbine part'}. Please share availability and lead time.`,
  )}`;
  const quoteHref = (partNumber: string) =>
    `https://mail.google.com/mail/?view=cm&fs=1&to=${SITE_EMAIL}?sub=${encodeURIComponent(`Quotation request for ${partNumber}`)}`;

  const heading = !hasQuery
    ? 'Popular parts from our product range'
    : showingFallback
      ? `No exact match for “${raw}” — here are parts customers often ask for`
      : exactCount > 0
        ? `Results for “${raw}”`
        : `No exact match for “${raw}” — similar parts you may need`;

  return (
    <div>
      {/* SEARCH */}
      <section className="relative -mt-8 px-4">
        <div className="mx-auto max-w-[1100px]">
          <form
            onSubmit={handleSubmit}
            role="search"
            className="flex flex-col gap-2 rounded-2xl border border-silver bg-white p-2 shadow-[0_18px_45px_rgba(9,35,59,0.14)] sm:flex-row"
          >
            <label htmlFor="not-found-search" className="sr-only">
              Search parts by part number, name or brand
            </label>
            <div className="flex flex-1 items-center gap-2 rounded-xl bg-bg px-4">
              <Search className="h-4 w-4 text-text-muted" aria-hidden="true" />
              <input
                id="not-found-search"
                type="search"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Search by part number, product name or brand…"
                className="h-12 w-full bg-transparent text-sm text-navy outline-none placeholder:text-text-muted"
              />
            </div>
            <button
              type="submit"
              className="h-12 rounded-xl bg-orange px-6 text-sm font-extrabold text-white transition hover:bg-orange/90"
            >
              Search parts
            </button>
            {hasQuery && (
              <button
                type="button"
                onClick={clearSearch}
                className="inline-flex h-12 items-center justify-center gap-1 rounded-xl border border-silver-dark px-4 text-xs font-bold text-text-muted transition hover:border-orange hover:text-navy"
              >
                <X className="h-3.5 w-3.5" /> Clear
              </button>
            )}
          </form>
          <p className="mt-2 px-2 text-[11px] text-white/60">
            {hasQuery ? (
              <>
                Showing suggestions for <b className="text-white/90">“{raw}”</b>.{' '}
                <Link href={`/products?search=${encodeURIComponent(raw)}`} className="font-bold text-orange-light hover:underline">
                  Search the full product range →
                </Link>
              </>
            ) : (
              <>
                Try a part number like <b className="text-white/90">RS52617</b>, a brand like{' '}
                <b className="text-white/90">Siemens</b>, or a component like{' '}
                <b className="text-white/90">combustion liner</b>.
              </>
            )}
          </p>
        </div>
      </section>

      {/* RESULTS */}
      <section className="px-4 py-10">
        <div className="mx-auto max-w-[1320px]">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[1.2px] text-orange-light">
                {hasQuery ? 'Product search' : 'Products & Parts'}
              </p>
              <h2 className="mt-2 max-w-3xl text-xl font-extrabold leading-snug text-white md:text-2xl">
                {heading}
              </h2>
              {hasQuery && (
                <p className="mt-1 text-xs text-white/60">
                  {exactCount > 0
                    ? `${exactCount} matching part${exactCount === 1 ? '' : 's'} found in the suggestion set.`
                    : 'We could not find an exact part number, so we are showing the closest matches.'}
                </p>
              )}
            </div>
            {hasQuery && matches.length > 0 && (
              <Link
                href={`/products?search=${encodeURIComponent(raw)}`}
                className="text-xs font-bold text-orange-light hover:underline"
              >
                View all matching products →
              </Link>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4">
            {displayProducts.map((product) => (
              <article
                key={product.id}
                className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-silver bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-orange/40 hover:shadow-lg"
              >
                <div className="relative h-36 bg-bg">
                  <img
                    src={product.image}
                    alt={`${product.title} ${product.partNumber}`}
                    className="h-full w-full object-cover p-3"
                    loading="lazy"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-navy/90 px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-wide text-white">
                    {product.brand}
                  </span>
                </div>
                <div className="flex flex-1 flex-col px-4 pb-4 pt-3">
                  <p className="text-[9px] font-bold uppercase tracking-wide text-orange">
                    {product.categoryName}
                  </p>
                  <h3 className="mt-1 line-clamp-2 text-[13px] font-bold leading-snug text-navy">
                    {product.title}
                  </h3>
                  <p className="mt-1 text-[10px] text-text-muted">
                    P/N: {product.partNumber} · {product.type}
                  </p>
                  <span className="mt-2 inline-flex w-fit items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[9px] font-bold text-emerald-700">
                    ● Available on request
                  </span>
                  <div className="mt-auto flex gap-2 pt-4">
                    <a
                      href={quoteHref(product.partNumber)}
                      className="flex-1 rounded-lg bg-navy px-2 py-2 text-center text-[10px] font-bold text-white transition hover:bg-navy-light"
                      target="_blank"
                    >
                      Request a Quote
                    </a>
                    <Link
                      href={`/products/${product.slug || product.id}`}
                      className="flex-1 rounded-lg border border-silver-dark px-2 py-2 text-center text-[10px] font-bold text-navy transition hover:border-orange/40"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* BRANDS */}
      <section className="bg-bg px-4 py-10">
        <div className="mx-auto max-w-[1320px]">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[1.2px] text-orange">
                Brands we support
              </p>
              <h2 className="mt-2 text-xl font-extrabold text-navy md:text-2xl">
                Search parts by manufacturer
              </h2>
            </div>
            <Link href="/brands" className="text-xs font-bold text-orange hover:underline">
              View all brands →
            </Link>
          </div>
          <div className="flex flex-wrap gap-2">
            {brands.map((brand) => (
              <button
                key={brand.slug}
                type="button"
                onClick={() => search(brand.name)}
                className="inline-flex items-center gap-2 rounded-full border border-silver bg-white px-4 py-2 text-xs font-bold text-navy transition hover:border-orange hover:text-orange"
              >
                {brand.name}
                <span className="rounded-full bg-bg px-2 py-0.5 text-[10px] font-semibold text-text-muted">
                  {brand.count}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="bg-white px-4 py-10">
        <div className="mx-auto max-w-[1320px]">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[1.2px] text-orange">
                Browse by category
              </p>
              <h2 className="mt-2 text-xl font-extrabold text-navy md:text-2xl">
                Find the right product family
              </h2>
            </div>
            <Link href="/part-numbers" className="text-xs font-bold text-orange hover:underline">
              Browse A–Z part index →
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <button
                key={category.slug}
                type="button"
                onClick={() => search(category.name)}
                className="flex items-center justify-between gap-3 rounded-xl border border-silver bg-bg px-4 py-3 text-left transition hover:border-orange hover:bg-white"
              >
                <span>
                  <span className="block text-sm font-bold text-navy">{category.name}</span>
                  <span className="mt-0.5 block text-[11px] text-text-muted">
                    {category.count} part{category.count === 1 ? '' : 's'}
                  </span>
                </span>
                <ArrowRight className="h-4 w-4 text-orange" />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* SOURCING CTA */}
      <section className="px-4 pb-14 pt-2">
        <div className="mx-auto max-w-[1320px]">
          <div className="overflow-hidden rounded-2xl bg-navy p-7 text-white shadow-xl md:p-10">
            <p className="text-[11px] font-extrabold uppercase tracking-[1.2px] text-orange-light">
              Still need help?
            </p>
            <h2 className="mt-2 max-w-2xl text-2xl font-extrabold leading-tight md:text-3xl">
              Can&apos;t find the exact part? Send us your requirement.
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/70">
              {hasQuery ? (
                <>
                  We did not find an exact listing for <b className="text-white">“{raw}”</b>. Share a
                  part number, drawing or nameplate details and our team will check availability,
                  confirm the correct part and send a quotation.
                </>
              ) : (
                <>
                  Share a part number, drawing or the details of the component you need. Our team
                  will check availability, confirm the correct part and send a quotation.
                </>
              )}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={enquiryHref}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange px-6 py-3 text-sm font-extrabold text-white transition hover:bg-orange/90"
              >
                <Mail className="h-4 w-4" /> Email {SITE_EMAIL}
              </a>
              {whatsappNumber && (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/30 px-6 py-3 text-sm font-bold text-white transition hover:border-orange-light hover:text-orange-light"
                >
                  <MessageCircle className="h-4 w-4" /> WhatsApp us
                </a>
              )}
              <Link
                href="/"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/30 px-6 py-3 text-sm font-bold text-white transition hover:border-orange-light hover:text-orange-light"
              >
                Go to Home
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
