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
const CARD_SIZE = 'h-[24rem]';
const MAX_INDUSTRIES = 6;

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

  return (
    <section
      className="relative py-16 sm:py-24 overflow-hidden antialiased
                 bg-[#f4f8fc] dark:bg-[#0B1220]
                 text-slate-800 dark:text-slate-200
                 [--grid:#dde8f3] dark:[--grid:#17233a]"
    >
      {/* Ambient glows */}
      <div className="absolute -top-[10%] -right-[5%] w-[40rem] h-[40rem] bg-[radial-gradient(circle_at_center,rgba(6,182,212,0.16)_0%,transparent_65%)] blur-[100px] pointer-events-none" />
      <div className="absolute -bottom-[10%] -left-[5%] w-[40rem] h-[40rem] bg-[radial-gradient(circle_at_center,rgba(37,99,235,0.12)_0%,transparent_65%)] dark:bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.2)_0%,transparent_65%)] blur-[100px] pointer-events-none" />

      {/* Blueprint grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,var(--grid)_1px,transparent_1px),linear-gradient(to_bottom,var(--grid)_1px,transparent_1px)] bg-[size:3.5rem_3.5rem] pointer-events-none [mask-image:radial-gradient(ellipse_at_center,black_70%,transparent_100%)]" />

      <div className="relative z-10 max-w-7xl mx-auto px-6">
        {/* ================= HEADER ================= */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between mb-10 sm:mb-14">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700 dark:text-cyan-300 mb-4">
              <span className="h-px w-8 bg-gradient-to-r from-blue-600 to-cyan-400" />
              Sectors we supply
            </p>
            <h2 className="text-4xl sm:text-5xl font-black tracking-tight leading-[1.05] text-slate-900 dark:text-white">
              Wherever a turbine spins,
              <span className="block bg-gradient-to-r from-blue-600 via-cyan-500 to-indigo-600 dark:from-blue-400 dark:via-cyan-300 dark:to-indigo-400 bg-clip-text text-transparent">
                our parts keep it turning.
              </span>
            </h2>
          </div>

          <div className="flex flex-col gap-5 max-w-sm lg:items-end lg:text-right">
            <p className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-400">
              From baseload power stations to high-stress offshore rigs, we supply precision
              components matched to how each industry runs.
            </p>
            <Link
              href="/industries"
              className="group inline-flex items-center gap-2 rounded-full bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-blue-600/25 transition-all duration-300 hover:bg-blue-700 hover:shadow-blue-600/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#f4f8fc] dark:focus-visible:ring-offset-[#0B1220]"
            >
              Explore all industries
              <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </div>

        {/* ================= GRID: 3 per row ================= */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {industries.slice(0, MAX_INDUSTRIES).map((ind, idx) => {
            const Icon = (ind.icon && INDUSTRY_ICONS[ind.icon]) || Package;
            const bgImage = INDUSTRY_IMAGES[idx % INDUSTRY_IMAGES.length];

            return (
              <Link
                key={ind.slug}
                href={`/industries/${ind.slug}`}
                className={cn(
                  CARD_SIZE,
                  'group relative isolate flex flex-col justify-between overflow-hidden rounded-[1.75rem] p-4',
                  'bg-white ring-1 ring-inset ring-slate-900/10',
                  'shadow-[0_14px_34px_-16px_rgba(15,23,42,0.35)]',
                  'transition-all duration-500 ease-out motion-reduce:transition-none',
                  'hover:-translate-y-1.5 hover:shadow-[0_32px_60px_-20px_rgba(37,99,235,0.45)]',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#f4f8fc] dark:focus-visible:ring-offset-[#0B1220]',
                )}
              >
                {/* ── Image layer: kept bright (light mode) in both themes ── */}
                <div className="absolute inset-0 -z-10">
                  <img
                    src={bgImage}
                    alt=""
                    width={960}
                    height={640}
                    loading="lazy"
                    className="h-full w-full object-cover saturate-[1.08] brightness-105 transition-transform duration-[1200ms] ease-out motion-reduce:transition-none group-hover:scale-110 will-change-transform"
                  />
                  {/* Soft light wash at the bottom only, so the photo stays bright */}
                  <div className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-white/70 via-white/20 to-transparent" />
                </div>

                {/* ── Top row ── */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/85 text-blue-600 shadow-md ring-1 ring-inset ring-white backdrop-blur-md transition-all duration-300 group-hover:bg-blue-600 group-hover:text-white">
                    <Icon className="h-5 w-5" />
                  </div>

                  {ind.partCount != null && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1.5 text-xs font-bold text-slate-800 shadow-md ring-1 ring-inset ring-white backdrop-blur-md whitespace-nowrap">
                      <span className="h-1.5 w-1.5 rounded-full bg-cyan-500 animate-pulse motion-reduce:animate-none" />
                      {ind.partCount.toLocaleString()} parts
                    </span>
                  )}
                </div>

                {/* ── Bottom frosted panel ── */}
                <div className="rounded-2xl bg-white/85 p-4 shadow-lg ring-1 ring-inset ring-white backdrop-blur-xl transition-all duration-500 group-hover:bg-white group-hover:ring-cyan-300">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-xl font-black leading-tight tracking-tight text-slate-900">
                      {ind.name}
                    </h3>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-900 text-white -rotate-45 transition-all duration-300 group-hover:rotate-0 group-hover:bg-blue-600">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>

                  <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-600">
                    {ind.description || 'Precision infrastructure and system modules.'}
                  </p>

                  {/* Accent line draws across on hover */}
                  <div className="mt-3 h-0.5 w-full overflow-hidden rounded-full bg-slate-200">
                    <div className="h-full w-full origin-left scale-x-[0.18] rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500 transition-transform duration-700 ease-out motion-reduce:transition-none group-hover:scale-x-100" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* ================= BOTTOM LINK ================= */}
        <div className="mt-10 flex justify-center">
          <Link
            href="/industries"
            className="group inline-flex items-center gap-2 rounded-full border border-blue-600/30 bg-white/70 px-6 py-3 text-sm font-bold text-blue-700 backdrop-blur transition-all duration-300 hover:border-blue-600 hover:bg-blue-600 hover:text-white dark:border-cyan-400/30 dark:bg-white/5 dark:text-cyan-300 dark:hover:bg-cyan-400 dark:hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            See every industry we serve
            <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
