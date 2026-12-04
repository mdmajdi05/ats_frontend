'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Zap, Flame, Ship, Factory, Shield, Package, ArrowUpRight, Target } from 'lucide-react';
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

// 7 cards tile a 12-col grid perfectly:
// row 1-2: [ 6 (tall) | 3 | 3 ]   row 2: [ 6 (tall) | 6 ]   row 3: [ 4 | 4 | 4 ]
const GRID_SPANS = [
  'sm:col-span-2 lg:col-span-6 lg:row-span-2',
  'lg:col-span-3',
  'lg:col-span-3',
  'sm:col-span-2 lg:col-span-6',
  'lg:col-span-4',
  'lg:col-span-4',
  'sm:col-span-2 lg:col-span-4',
];

// Tinted overlay per card
const ACCENTS = [
  'from-blue-600/50 via-indigo-900/30',
  'from-cyan-500/45 via-sky-900/30',
  'from-indigo-600/50 via-violet-900/30',
  'from-sky-500/45 via-blue-900/30',
  'from-teal-500/45 via-cyan-900/30',
  'from-blue-500/50 via-slate-900/30',
  'from-violet-500/45 via-indigo-900/30',
];

export default function IndustriesGrid() {
  const [industries, setIndustries] = useState<Industry[]>(fallbackIndustries as unknown as Industry[]);

  useEffect(() => {
    (async () => {
      try {
        const res = await request<{ success: boolean; data: Industry[] }>('/industries');
        if (res?.data?.length) setIndustries(res.data);
      } catch { /* keep fallback */ }
    })();
  }, []);

  return (
    <section
      className="relative py-16 sm:py-24 overflow-hidden antialiased
                 bg-[#f4f8fc] dark:bg-[#0B1220]
                 text-slate-800 dark:text-slate-200
                 [--grid:#e2ecf5] dark:[--grid:#1E293B]"
    >
      {/* Ambient glows */}
      <div className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] bg-[radial-gradient(circle_at_center,_rgba(6,182,212,0.15)_0%,_transparent_65%)] dark:bg-[radial-gradient(circle_at_center,_rgba(6,182,212,0.18)_0%,_transparent_65%)] blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-5%] w-[600px] h-[600px] bg-[radial-gradient(circle_at_center,_rgba(37,99,235,0.1)_0%,_transparent_65%)] dark:bg-[radial-gradient(circle_at_center,_rgba(99,102,241,0.2)_0%,_transparent_65%)] blur-[100px] pointer-events-none" />

      {/* Grid pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,var(--grid)_1px,transparent_1px),linear-gradient(to_bottom,var(--grid)_1px,transparent_1px)] bg-[size:50px_50px] pointer-events-none [mask-image:radial-gradient(ellipse_at_center,black_80%,transparent_100%)]" />

      <div className="relative max-w-7xl mx-auto px-6 z-10">

        {/* ================= HEADER ================= */}
        <div className="max-w-3xl mb-12 relative">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-blue-600/10 dark:bg-blue-400/10 border border-blue-500/20 dark:border-blue-400/30 text-blue-600 dark:text-blue-300 text-[11px] font-black uppercase tracking-wider mb-4 shadow-xs">
            <Target className="w-3.5 h-3.5" /> Sectors & Global Scope
          </div>
          <h2 className="text-4xl sm:text-5xl font-black tracking-tight leading-[1.1] text-slate-900 dark:text-white">
            Industries <br />
            <span className="bg-gradient-to-r from-blue-600 via-cyan-500 to-indigo-600 dark:from-blue-400 dark:via-cyan-300 dark:to-indigo-400 bg-clip-text text-transparent">
              We Power Ahead
            </span>
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base mt-3 font-normal leading-relaxed max-w-xl">
            Wherever a critical turbine spins, we deliver. From baseline heavy stations to high-stress offshore setups, we provide precision components.
          </p>
        </div>

        {/* ================= BENTO GRID ================= */}
        {/* Row heights are in rem so they scale with the root font-size (87.5% / 81.25% / 75%) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 auto-rows-[17rem] lg:auto-rows-[16.5rem]">
          {industries.slice(0, 7).map((ind, idx) => {
            const Icon = (ind.icon && INDUSTRY_ICONS[ind.icon]) || Package;
            const bgImage = INDUSTRY_IMAGES[idx % INDUSTRY_IMAGES.length];
            const span = GRID_SPANS[idx % GRID_SPANS.length];
            const accent = ACCENTS[idx % ACCENTS.length];
            const isFeatured = idx === 0;
            const isWide = idx === 3;
            const big = isFeatured || isWide;

            return (
              <Link
                key={ind.slug}
                href={`/industries/${ind.slug}`}
                className={cn(
                  'group relative isolate flex flex-col justify-between p-4 rounded-3xl overflow-hidden',
                  'bg-slate-900 ring-1 ring-inset ring-white/10',
                  'transition-all duration-500 ease-out hover:-translate-y-1.5',
                  'shadow-[0_10px_30px_-10px_rgba(15,23,42,0.35)]',
                  'hover:shadow-[0_30px_60px_-15px_rgba(37,99,235,0.45)] dark:hover:shadow-[0_30px_60px_-15px_rgba(6,182,212,0.35)]',
                  span
                )}
              >
                {/* ── Image layer ── */}
                <div className="absolute inset-0 -z-10">
                  <img
                    src={bgImage}
                    alt={ind.name}
                    width={960}
                    height={640}
                    loading="lazy"
                    className="w-full h-full object-cover scale-100 saturate-[1.05] transition-transform duration-[1200ms] ease-out group-hover:scale-110 group-hover:saturate-[1.25] will-change-transform"
                  />
                  {/* Dark readability gradient */}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/50 to-slate-950/10" />
                  {/* Brand colour wash */}
                  <div className={cn(
                    'absolute inset-0 bg-gradient-to-br to-transparent mix-blend-soft-light opacity-70 group-hover:opacity-100 transition-opacity duration-500',
                    accent
                  )} />
                  {/* Vignette */}
                  <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(2,6,23,0.55)_100%)]" />
                  {/* Light sweep on hover */}
                  <div className="absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-120%] group-hover:translate-x-[520%] transition-transform duration-[1100ms] ease-out" />
                </div>

                {/* ── Top row ── */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-white/15 backdrop-blur-md ring-1 ring-inset ring-white/30 transition-all duration-300 group-hover:bg-white group-hover:scale-105">
                      <Icon className="w-5 h-5 text-white group-hover:text-blue-600 transition-colors duration-300" />
                    </div>
                    <span className="font-mono text-[10px] font-bold tracking-[0.2em] text-white/60">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                  </div>

                  {ind.partCount != null && (
                    <span className="px-2.5 py-1 rounded-full bg-black/35 backdrop-blur-md ring-1 ring-inset ring-white/20 text-white font-mono text-[10px] font-bold tracking-wide whitespace-nowrap">
                      <span className="inline-block w-1.5 h-1.5 mr-1.5 rounded-full bg-cyan-400 animate-pulse" />
                      {ind.partCount.toLocaleString()} parts
                    </span>
                  )}
                </div>

                {/* ── Bottom glass panel ── */}
                <div className="rounded-xl p-3 bg-white/10 backdrop-blur-xl ring-1 ring-inset ring-white/20 transition-all duration-500 group-hover:bg-white/[0.16] group-hover:ring-white/40">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className={cn(
                      'font-black tracking-tight text-white leading-tight',
                      big ? 'text-[1.35rem] lg:text-[1.75rem]' : 'text-[0.95rem] lg:text-[1.15rem]'
                    )}>
                      {ind.name}
                    </h3>
                    <span className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center bg-white/90 text-slate-900 -rotate-12 transition-all duration-300 group-hover:rotate-0 group-hover:bg-cyan-400">
                      <ArrowUpRight className="w-4 h-4" />
                    </span>
                  </div>

                  {/* Description: always visible on mobile + big cards, reveals on hover for small cards */}
                  <div className={cn(
                    'grid transition-[grid-template-rows] duration-500 ease-out',
                    big
                      ? 'grid-rows-[1fr]'
                      : 'grid-rows-[1fr] lg:grid-rows-[0fr] lg:group-hover:grid-rows-[1fr]'
                  )}>
                    <p className="overflow-hidden text-[12px] leading-relaxed text-slate-200 mt-1 line-clamp-2">
                      {ind.description || 'Precision infrastructure & system modules.'}
                    </p>
                  </div>
                </div>

                {/* Bottom glow edge */}
                <div className="absolute bottom-0 inset-x-0 h-[3px] bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500 scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-500" />
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}