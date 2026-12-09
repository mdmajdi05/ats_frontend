'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Zap, Settings, Circle, Wrench, Cpu, Activity, ArrowRight, Layers } from 'lucide-react';
import type { Category } from '@/types';

const ICON_MAP: Record<string, React.ElementType> = {
  zap: Zap,
  settings: Settings,
  circle: Circle,
  tool: Wrench,
  cpu: Cpu,
  activity: Activity,
  wrench: Wrench,
};

const CAT_IMAGES = [
  '/images/part-engine-1.jpg',
  '/images/part-landing-gear.jpg',
  '/images/part-controls.jpg',
  '/images/part-exhaust.jpg',
  '/images/part-fuselage.jpg',
  '/images/part-turbofan.jpg',
];

/** FSG group → product range category slug (kept in sync with src/lib/catalog-data.ts). */
const FSG_CATEGORY_SLUG: Record<string, string> = {
  '28': 'accessories',
  '66': 'sensors',
  '61': 'control-systems',
  '29': 'fuel-systems',
  '31': 'bearings-seals',
};

export default function FeaturedCategories({ categories }: { categories: Category[] }) {
  const { featured, totalParts } = useMemo(() => {
    const featured = categories.slice(0, 6);
    const totalParts = featured.reduce((acc, curr) => acc + (curr.partCount || 0), 0);
    return { featured, totalParts };
  }, [categories]);

  return (
    <section
      className="relative py-20 lg:py-28 overflow-hidden isolate
                 bg-[#fafcff] dark:bg-[#0F172A]
                 [--dot:#cbd5e1] dark:[--dot:#334155]"
    >
      {/* Fluid glows */}
      <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-gradient-to-bl from-sky-200/30 via-indigo-100/20 to-transparent dark:from-sky-500/15 dark:via-indigo-500/10 dark:to-transparent rounded-full blur-[160px] pointer-events-none" />
      <div className="absolute -bottom-20 -left-20 w-[600px] h-[600px] bg-sky-100/40 dark:bg-indigo-500/10 rounded-full blur-[140px] pointer-events-none" />

      {/* Dot matrix grid (color from --dot variable) */}
      <div className="absolute inset-0 bg-[radial-gradient(var(--dot)_1px,transparent_1px)] [background-size:24px_24px] opacity-40 dark:opacity-60 [mask-image:radial-gradient(ellipse_at_top_left,black_60%,transparent_100%)] pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-6 z-10 text-slate-800 dark:text-slate-200">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-start">

          {/* LEFT PANEL */}
          <div className="lg:col-span-4 lg:sticky lg:top-8 space-y-8">
            <div>
              <div className="inline-flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-widest mb-4 px-3 py-1 rounded-full border
                              text-indigo-600 bg-indigo-50 border-indigo-100
                              dark:text-indigo-300 dark:bg-indigo-500/15 dark:border-indigo-400/30">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 dark:bg-indigo-400 animate-pulse" /> Precision Navigation
              </div>
              <h2 className="text-4xl lg:text-5xl font-black text-slate-900 dark:text-white tracking-tight leading-[1.05] mb-4">
                Engineered <br />
                <span className="bg-gradient-to-r from-sky-600 via-indigo-600 to-slate-900 dark:from-sky-300 dark:via-indigo-300 dark:to-violet-300 bg-clip-text text-transparent">
                  Categories
                </span>
              </h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm font-normal leading-relaxed max-w-sm">
                Structured specifically around turbine operator frameworks: search components via advanced systems, exact platforms, or discrete part groups instantly.
              </p>
            </div>

            {/* Inventory counter widget */}
            <div className="p-6 rounded-2xl border backdrop-blur-md relative overflow-hidden group
                            bg-white border-slate-100 shadow-[0_10px_30px_rgba(148,163,184,0.08)]
                            dark:bg-slate-800 dark:border-slate-700 dark:shadow-[0_10px_30px_rgba(0,0,0,0.4)]">
              <div className="absolute top-0 right-0 w-24 h-24 bg-sky-50 dark:bg-sky-500/10 rounded-bl-full transition-all duration-500 group-hover:scale-110 pointer-events-none" />
              <div className="flex items-center gap-4 mb-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center
                                bg-sky-50 text-sky-600
                                dark:bg-sky-500/15 dark:text-sky-300">
                  <Layers className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Live Repository</span>
              </div>
              <div className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                {totalParts.toLocaleString()}+
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Verified components active across core sets</p>

              <Link
                href="/products"
                className="mt-5 w-full inline-flex items-center justify-between text-xs font-bold text-white px-4 py-3 rounded-xl transition-all duration-300 group/btn shadow-md
                           bg-slate-950 hover:bg-indigo-600 shadow-slate-950/10
                           dark:bg-indigo-600 dark:hover:bg-indigo-500 dark:shadow-black/30"
              >
                <span>View Full Grid System</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover/btn:translate-x-1" />
              </Link>
            </div>
          </div>

          {/* RIGHT PANEL */}
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {featured.map((cat, idx) => {
              const Icon = ICON_MAP[cat.icon] || Settings;
              return (
                <Link
                  key={cat.id}
                  href={FSG_CATEGORY_SLUG[cat.fsg] ? `/categories/${FSG_CATEGORY_SLUG[cat.fsg]}` : '/products'}
                  className="group relative flex items-center justify-between p-5 rounded-2xl border transition-all duration-300 overflow-hidden min-h-[110px]
                             bg-white border-slate-100 shadow-[0_4px_20px_rgba(148,163,184,0.03)]
                             hover:border-indigo-200 hover:shadow-[0_20px_35px_rgba(99,102,241,0.08)]
                             dark:bg-slate-800 dark:border-slate-700 dark:shadow-[0_4px_20px_rgba(0,0,0,0.25)]
                             dark:hover:border-indigo-400/50 dark:hover:shadow-[0_20px_35px_rgba(0,0,0,0.5)]"
                >
                  {/* Corner accent */}
                  <div className="absolute right-[-20px] bottom-[-20px] w-28 h-28 bg-gradient-to-tr from-sky-500/[0.02] to-indigo-500/[0.04] dark:from-sky-400/10 dark:to-indigo-400/10 rounded-full group-hover:scale-125 transition-transform duration-500 pointer-events-none" />

                  {/* Left strip */}
                  <div className="absolute left-0 top-0 bottom-0 w-[4px] bg-slate-200 dark:bg-slate-600 group-hover:bg-gradient-to-b group-hover:from-sky-500 group-hover:to-indigo-500 transition-all duration-300" />

                  {/* Hover image texture */}
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-[0.03] dark:group-hover:opacity-[0.07] pointer-events-none transition-opacity duration-300">
                    <Image
                      src={cat.imageUrl || CAT_IMAGES[idx % CAT_IMAGES.length]}
                      alt={`${cat.name || 'Category'} - gas turbine parts`}
                      fill
                      className="object-cover scale-110"
                      unoptimized
                    />
                  </div>

                  {/* Left content */}
                  <div className="flex items-center gap-4 relative z-10 pl-2">
                    <div className="w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 transition-all duration-300
                                    bg-slate-50 border-slate-100 text-slate-600
                                    group-hover:bg-indigo-50 group-hover:text-indigo-600 group-hover:border-indigo-100
                                    dark:bg-slate-900 dark:border-slate-600 dark:text-slate-300
                                    dark:group-hover:bg-indigo-500/20 dark:group-hover:text-indigo-300 dark:group-hover:border-indigo-400/40">
                      <Icon className="w-5 h-5 stroke-[2]" />
                    </div>

                    <div className="space-y-1">
                      <h3 className="text-[14px] font-black tracking-tight transition-transform duration-200 group-hover:translate-x-0.5
                                     text-slate-800 group-hover:text-slate-950
                                     dark:text-slate-100 dark:group-hover:text-white">
                        {cat.name}
                      </h3>
                      <span className="inline-block text-[10px] font-extrabold uppercase tracking-widest px-2 py-0.5 rounded
                                       text-indigo-700 bg-indigo-50
                                       dark:text-indigo-300 dark:bg-indigo-500/15">
                        FSG Group: {cat.fsg || '000'}
                      </span>
                    </div>
                  </div>

                  {/* Right badge */}
                  <div className="flex flex-col items-end gap-1.5 relative z-10 shrink-0 text-right">
                    <span className="text-[13px] font-black border px-2.5 py-1 rounded-xl transition-all duration-300
                                     text-slate-900 bg-slate-50 border-slate-100
                                     group-hover:bg-slate-950 group-hover:text-white group-hover:border-transparent
                                     dark:text-slate-100 dark:bg-slate-900 dark:border-slate-600
                                     dark:group-hover:bg-indigo-600 dark:group-hover:text-white dark:group-hover:border-transparent">
                      {cat.partCount.toLocaleString()}
                    </span>
                    <span className="text-[9px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Parts</span>
                  </div>
                </Link>
              );
            })}
          </div>

        </div>
      </div>
    </section>
  );
}