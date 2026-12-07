'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Zap, Flame, Ship, Factory, Shield, Package, ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Industry } from '@/types';
import { request } from '@/lib/api-client';
import fallbackIndustries from '@/data/industries/industries.json';
import type { ElementType } from 'react';

const INDUSTRY_ICONS: Record<string, ElementType> = {
  zap: Zap,
  flame: Flame,
  ship: Ship,
  factory: Factory,
  shield: Shield,
};

const INDUSTRY_IMAGES = [
  '/images/part-engine-1.jpg',
  '/images/part-landing-gear.jpg',
  '/images/part-controls.jpg',
  '/images/part-exhaust.jpg',
  '/images/part-fuselage.jpg',
  '/images/part-turbofan.jpg',
  '/images/part-propeller.jpg',
  '/images/part-cockpit.jpg',
];

/**
 * 3 cards per row on desktop (6 cards = 2 full rows). Every card is the same size.
 * Sizes are in rem so they follow the root font-size scaling
 * (87.5% / 81.25% / 75%) set in the root layout.
 */
const CARD_SIZE = 'h-[26rem]';
const MAX_INDUSTRIES = 6;

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange focus-visible:ring-offset-2 focus-visible:ring-offset-[#F8F9FC] dark:focus-visible:ring-offset-navy';

export default function IndustriesGrid() {
  const [industries, setIndustries] = useState<Industry[]>(
    fallbackIndustries as unknown as Industry[],
  );

  useEffect(() => {
    (async () => {
      try {
        const res = await request<{ success: boolean; data: Industry[] }>('/industries');
        if (res?.data?.length) setIndustries(res.data);
      } catch {
        /* keep fallback */
      }
    })();
  }, []);

  const visible = industries.slice(0, MAX_INDUSTRIES);
  const totalParts = visible.reduce((sum, ind) => sum + (ind.partCount ?? 0), 0);

  return (
    <section className="relative overflow-hidden bg-[#F8F9FC] py-20 antialiased dark:bg-navy sm:py-28">
      {/* One soft glow: the only decoration behind the cards */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 -top-40 h-[34rem] w-[34rem] rounded-full bg-orange/10 blur-3xl dark:bg-orange/15"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-6">
        {/* ================= HEADER ================= */}
        <div className="mb-12 grid gap-8 lg:mb-16 lg:grid-cols-[1.35fr_1fr] lg:items-end lg:gap-16">
          <h2 className="text-4xl font-black leading-[1.05] tracking-tight text-navy dark:text-white sm:text-5xl lg:text-6xl">
            Wherever a turbine spins,
            <span className="mt-1 block text-slate-400 dark:text-slate-500">
              our parts keep it turning.
            </span>
          </h2>

          <div className="flex flex-col items-start gap-6">
            <p className="max-w-md text-base leading-relaxed text-slate-600 dark:text-slate-300">
              From baseload power stations to high-stress offshore rigs, we supply precision
              components matched to how each industry runs.
            </p>

            <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
              <Link
                href="/industries"
                className={cn(
                  'group inline-flex items-center gap-2 rounded-full bg-orange px-6 py-3 text-sm font-bold text-white',
                  'shadow-lg shadow-orange/30 transition duration-300 hover:brightness-110',
                  FOCUS_RING,
                )}
              >
                Explore all industries
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>

              {totalParts > 0 && (
                <p className="flex items-baseline gap-2">
                  <span className="text-3xl font-black tabular-nums text-navy dark:text-white">
                    {totalParts.toLocaleString('en-US')}
                  </span>
                  <span className="text-sm text-slate-500 dark:text-slate-400">
                    parts across {visible.length} sectors
                  </span>
                </p>
              )}
            </div>
          </div>
        </div>

        {/* ================= GRID: 3 per row ================= */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {visible.map((ind, idx) => {
            const Icon = (ind.icon && INDUSTRY_ICONS[ind.icon]) || Package;
            const bgImage = INDUSTRY_IMAGES[idx % INDUSTRY_IMAGES.length];

            return (
              <Link
                key={ind.slug}
                href={`/industries/${ind.slug}`}
                className={cn(
                  CARD_SIZE,
                  'group relative isolate flex flex-col justify-between overflow-hidden rounded-3xl p-5',
                  'bg-navy shadow-[0_18px_40px_-20px_rgba(10,22,40,0.55)]',
                  'transition-all duration-500 ease-out motion-reduce:transition-none',
                  'hover:-translate-y-1.5 hover:shadow-[0_34px_60px_-24px_rgba(10,22,40,0.7)]',
                  FOCUS_RING,
                )}
              >
                {/* ── Image layer ── */}
                <div className="absolute inset-0 -z-10">
                  <img
                    src={bgImage}
                    alt=""
                    width={960}
                    height={640}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-[1200ms] ease-out will-change-transform group-hover:scale-110 motion-reduce:transition-none"
                  />
                  {/* Navy wash: light at the top for the chips, deep at the bottom for the text */}
                  <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/55 to-navy/10" />
                </div>

                {/* ── Top row ── */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/25 bg-white/15 text-white backdrop-blur-md transition-colors duration-300 group-hover:border-orange group-hover:bg-orange">
                    <Icon className="h-5 w-5" />
                  </div>

                  {ind.partCount != null && (
                    <span className="whitespace-nowrap rounded-full border border-white/25 bg-white/15 px-3 py-1.5 text-xs font-bold tabular-nums text-white backdrop-blur-md">
                      {ind.partCount.toLocaleString('en-US')} parts
                    </span>
                  )}
                </div>

                {/* ── Bottom content ── */}
                <div>
                  <h3 className="text-2xl font-black leading-tight tracking-tight text-white">
                    {ind.name}
                  </h3>
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-white/75">
                    {ind.description || 'Precision infrastructure and system modules.'}
                  </p>

                  <div className="mt-5 flex items-center justify-between border-t border-white/15 pt-4">
                    <span className="text-sm font-bold text-white">View parts</span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-navy transition-all duration-300 group-hover:rotate-0 group-hover:bg-orange group-hover:text-white sm:-rotate-45">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                </div>

                {/* Orange edge draws across the bottom on hover */}
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-orange transition-transform duration-500 ease-out group-hover:scale-x-100 motion-reduce:transition-none"
                />
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}