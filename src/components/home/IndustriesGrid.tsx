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

/** 3 cards per row on desktop (6 cards = 2 full rows). All sizes are in rem. */
const MAX_INDUSTRIES = 6;

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange focus-visible:ring-offset-2 focus-visible:ring-offset-[#F8F9FC] dark:focus-visible:ring-offset-navy';

/** White frame + shadow shared by every overlapping photo. */
const PHOTO =
  'absolute object-cover rounded-3xl ring-[6px] ring-white shadow-[0_24px_50px_-18px_rgba(10,22,40,0.45)] dark:ring-[#16243d]';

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
  const imageAt = (i: number) => INDUSTRY_IMAGES[i % INDUSTRY_IMAGES.length];

  return (
    <section className="relative overflow-hidden bg-[#F8F9FC] py-20 antialiased dark:bg-navy sm:py-28">
      {/* One soft glow behind the collage */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 -top-40 h-[34rem] w-[34rem] rounded-full bg-orange/10 blur-3xl dark:bg-orange/15"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-6">
        {/* ================= HEADER + OVERLAPPING COLLAGE ================= */}
        <div className="mb-16 grid items-center gap-12 lg:mb-24 lg:grid-cols-2 lg:gap-8">
          <div>
            <h2 className="text-4xl font-black leading-[1.05] tracking-tight text-navy dark:text-white sm:text-5xl xl:text-6xl">
              Wherever a turbine spins,
              <span className="mt-1 block text-slate-400 dark:text-slate-500">
                our parts keep it turning.
              </span>
            </h2>

            <p className="mt-6 max-w-md text-base leading-relaxed text-slate-600 dark:text-slate-300">
              From baseload power stations to high-stress offshore rigs, we supply precision
              components matched to how each industry runs.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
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

          {/* Three photos stacked at angles; decorative, so hidden from assistive tech */}
          <div aria-hidden="true" className="relative mx-auto hidden h-[25rem] w-full max-w-[36rem] lg:block">
            <img
              src={imageAt(0)}
              alt=""
              loading="lazy"
              className={cn(PHOTO, 'left-0 top-8 h-[17rem] w-[58%] -rotate-6')}
            />
            <img
              src={imageAt(1)}
              alt=""
              loading="lazy"
              className={cn(PHOTO, 'right-0 top-0 z-10 h-[15rem] w-[50%] rotate-6')}
            />
            <img
              src={imageAt(2)}
              alt=""
              loading="lazy"
              className={cn(PHOTO, 'bottom-0 left-[24%] z-20 h-[13rem] w-[54%] -rotate-2')}
            />
            <span className="absolute bottom-6 right-2 z-30 flex h-16 w-16 items-center justify-center rounded-2xl bg-orange text-white shadow-xl shadow-orange/40 ring-4 ring-white dark:ring-[#16243d]">
              <Zap className="h-7 w-7" />
            </span>
          </div>
        </div>

        {/* ================= GRID: 3 per row, photos overlap the card edge ================= */}
        <div className="grid grid-cols-1 gap-x-6 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((ind, idx) => {
            const Icon = (ind.icon && INDUSTRY_ICONS[ind.icon]) || Package;
            const tilt = idx % 2 === 0;

            return (
              <Link
                key={ind.slug}
                href={`/industries/${ind.slug}`}
                className={cn(
                  'group relative flex h-full flex-col rounded-3xl px-6 pb-6 pt-[12.75rem]',
                  'border border-slate-200 bg-white shadow-[0_16px_40px_-24px_rgba(10,22,40,0.35)]',
                  'dark:border-white/10 dark:bg-[#16243d]',
                  'transition-all duration-500 ease-out motion-reduce:transition-none',
                  'hover:-translate-y-1.5 hover:border-orange/40 hover:shadow-[0_32px_60px_-26px_rgba(10,22,40,0.5)]',
                  FOCUS_RING,
                )}
              >
                {/* Two overlapping photos that pop out of the card's top edge */}
                <div aria-hidden="true" className="absolute inset-x-5 -top-8 h-[11.5rem]">
                  <img
                    src={imageAt(idx + 1)}
                    alt=""
                    loading="lazy"
                    className={cn(
                      PHOTO,
                      'inset-0 h-full w-full opacity-95 transition-transform duration-500 ease-out motion-reduce:transition-none',
                      tilt
                        ? 'translate-x-3 rotate-[5deg] group-hover:translate-x-5 group-hover:rotate-[8deg]'
                        : '-translate-x-3 -rotate-[5deg] group-hover:-translate-x-5 group-hover:-rotate-[8deg]',
                    )}
                  />
                  <img
                    src={imageAt(idx)}
                    alt=""
                    width={960}
                    height={640}
                    loading="lazy"
                    className={cn(
                      PHOTO,
                      'inset-0 h-full w-full transition-transform duration-500 ease-out motion-reduce:transition-none',
                      tilt
                        ? '-rotate-2 group-hover:rotate-0 group-hover:scale-[1.02]'
                        : 'rotate-2 group-hover:rotate-0 group-hover:scale-[1.02]',
                    )}
                  />
                </div>

                {/* Parts badge on the photo */}
                {ind.partCount != null && (
                  <span className="absolute right-9 top-1 z-20 whitespace-nowrap rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold tabular-nums text-navy shadow-md backdrop-blur">
                    {ind.partCount.toLocaleString('en-US')} parts
                  </span>
                )}

                {/* Icon chip straddles the photo and the card body */}
                <span className="absolute left-8 top-[8.9rem] z-20 flex h-12 w-12 items-center justify-center rounded-2xl bg-orange text-white shadow-lg shadow-orange/30 ring-4 ring-white transition-transform duration-300 group-hover:-translate-y-0.5 dark:ring-[#16243d]">
                  <Icon className="h-5 w-5" />
                </span>

                <h3 className="text-xl font-black leading-tight tracking-tight text-navy dark:text-white">
                  {ind.name}
                </h3>
                <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {ind.description || 'Precision infrastructure and system modules.'}
                </p>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-white/10">
                  <span className="text-sm font-bold text-navy transition-colors group-hover:text-orange dark:text-white">
                    View parts
                  </span>
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-navy text-white transition-all duration-300 group-hover:bg-orange sm:-rotate-45 sm:group-hover:rotate-0">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
