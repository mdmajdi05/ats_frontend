'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Plane, Settings, Flame, Fuel, Activity, Cpu, Radio,
  Thermometer, Shield, Zap, Package, Hash, BadgeCheck, Search,
  Anchor, ChevronRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import siteCategories from '@/data/categories/site-categories.json';

const ICON_MAP: Record<string, React.ElementType> = {
  plane: Plane, settings: Settings, flame: Flame, fuel: Fuel,
  activity: Activity, cpu: Cpu, radio: Radio, thermometer: Thermometer,
  shield: Shield, zap: Zap, package: Package, hash: Hash,
  badgecheck: BadgeCheck, search: Search, anchor: Anchor,
};

// Dark bg uses -950 at 90% so badges stay readable on top of photos
const GROUP_COLORS: Record<string, { bg: string; text: string; border: string; dot: string }> = {
  'Aero-Derivative Gas Turbines': {
    bg: 'bg-blue-50 dark:bg-blue-950/90',
    text: 'text-blue-700 dark:text-blue-300',
    border: 'border-blue-200 dark:border-blue-400/30',
    dot: 'bg-blue-500 dark:bg-blue-400',
  },
  'Heavy-Duty Gas Turbines': {
    bg: 'bg-purple-50 dark:bg-purple-950/90',
    text: 'text-purple-700 dark:text-purple-300',
    border: 'border-purple-200 dark:border-purple-400/30',
    dot: 'bg-purple-500 dark:bg-purple-400',
  },
  'Turbine Hot Gas Path': {
    bg: 'bg-orange-50 dark:bg-orange-950/90',
    text: 'text-orange-700 dark:text-orange-300',
    border: 'border-orange-200 dark:border-orange-400/30',
    dot: 'bg-orange-500 dark:bg-orange-400',
  },
  'Control & Monitoring': {
    bg: 'bg-cyan-50 dark:bg-cyan-950/90',
    text: 'text-cyan-700 dark:text-cyan-300',
    border: 'border-cyan-200 dark:border-cyan-400/30',
    dot: 'bg-cyan-500 dark:bg-cyan-400',
  },
  'Rotating & Support Components': {
    bg: 'bg-emerald-50 dark:bg-emerald-950/90',
    text: 'text-emerald-700 dark:text-emerald-300',
    border: 'border-emerald-200 dark:border-emerald-400/30',
    dot: 'bg-emerald-500 dark:bg-emerald-400',
  },
  'Power Generation & Auxiliary': {
    bg: 'bg-amber-50 dark:bg-amber-950/90',
    text: 'text-amber-700 dark:text-amber-300',
    border: 'border-amber-200 dark:border-amber-400/30',
    dot: 'bg-amber-500 dark:bg-amber-400',
  },
  'Procurement Services': {
    bg: 'bg-rose-50 dark:bg-rose-950/90',
    text: 'text-rose-700 dark:text-rose-300',
    border: 'border-rose-200 dark:border-rose-400/30',
    dot: 'bg-rose-500 dark:bg-rose-400',
  },
};

function getGroupColor(group: string) {
  return GROUP_COLORS[group] || {
    bg: 'bg-slate-50 dark:bg-slate-800',
    text: 'text-slate-700 dark:text-slate-300',
    border: 'border-slate-200 dark:border-slate-600',
    dot: 'bg-slate-500 dark:bg-slate-400',
  };
}

function groupSlug(name: string) {
  return name.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-').replace(/-{2,}/g, '-').replace(/^-|-$/g, '');
}

export default function CategoriesSection() {
  const [activeGroup, setActiveGroup] = useState<string | null>(null);

  const groups = [...new Set(siteCategories.map((c) => c.group))];

  const filtered = activeGroup
    ? siteCategories.filter((c) => c.group === activeGroup)
    : siteCategories;

  return (
    <section className="relative py-20 overflow-hidden bg-gradient-to-b from-[#F0F4F8] via-white to-[#F8F9FF] dark:from-[#0F172A] dark:via-[#111C33] dark:to-[#0F172A]">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-indigo-50 dark:bg-indigo-500/10 rounded-full blur-3xl opacity-60 dark:opacity-100" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-amber-50 dark:bg-sky-500/10 rounded-full blur-3xl opacity-40 dark:opacity-100" />
      </div>

      <div className="relative max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 text-brand dark:text-indigo-300 text-sm font-semibold uppercase tracking-wider mb-3">
            <span className="w-6 h-px bg-brand dark:bg-indigo-300" /> Categories <span className="w-6 h-px bg-brand dark:bg-indigo-300" />
          </div>
          <h2 className="text-3xl lg:text-4xl font-bold text-[#0A1628] dark:text-slate-100 mb-3">
            Browse by Product Category
          </h2>
          <p className="text-[#4A4A6A] dark:text-slate-400 max-w-2xl mx-auto text-base">
            Browse by turbine platform, component type, or procurement method. Whatever works for you.
          </p>
        </div>

        {/* Group filter tabs */}
        <div className="flex flex-wrap justify-center gap-2 mb-10">
          <button
            onClick={() => setActiveGroup(null)}
            className={cn(
              'px-4 py-2 rounded-full text-sm font-medium transition-all border',
              !activeGroup
                ? 'bg-navy dark:bg-indigo-600 text-white border-navy dark:border-indigo-500 shadow-md'
                : 'bg-white dark:bg-slate-800 text-[#4A4A6A] dark:text-slate-300 border-silver hover:border-navy/30 dark:hover:border-indigo-400/50 hover:text-navy dark:hover:text-white'
            )}
          >
            All Categories
          </button>
          {groups.map((g) => {
            const colors = getGroupColor(g);
            return (
              <button
                key={g}
                onClick={() => setActiveGroup(g)}
                className={cn(
                  'px-4 py-2 rounded-full text-sm font-medium transition-all border',
                  activeGroup === g
                    ? `${colors.bg} ${colors.text} ${colors.border} shadow-sm`
                    : 'bg-white dark:bg-slate-800 text-[#4A4A6A] dark:text-slate-300 border-silver hover:border-navy/30 dark:hover:border-indigo-400/50 hover:text-navy dark:hover:text-white'
                )}
              >
                <span className={cn('inline-block w-1.5 h-1.5 rounded-full mr-1.5 align-middle', colors.dot)} />
                {g}
              </button>
            );
          })}
        </div>

        {/* Active group banner (sits on a photo, so it stays dark in both themes) */}
        {activeGroup && (
          <div className="relative mb-10 rounded-2xl overflow-hidden h-48 sm:h-56">
            <img
              src={`/images/categories/banner-${groupSlug(activeGroup)}.jpg`}
              alt={activeGroup}
              width={640}
              height={360}
              className="w-full h-full object-cover"
              onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
            />
            <div className="absolute inset-0 bg-gradient-to-r from-navy/80 via-navy/50 to-transparent flex items-center px-8">
              <div>
                <div className={cn(
                  'inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-3',
                  getGroupColor(activeGroup).bg,
                  getGroupColor(activeGroup).text
                )}>
                  {activeGroup}
                </div>
                <h3 className="text-2xl sm:text-3xl font-bold text-white mb-2">
                  {activeGroup}
                </h3>
                <p className="text-white/70 text-sm max-w-lg">
                  {filtered.length} categories &middot; {filtered.reduce((s, c) => s + c.partCount, 0).toLocaleString()} parts
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Categories grid */}
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,16rem),20rem))] justify-center gap-5">
          {filtered.slice(0, 12).map((cat) => {
            const colors = getGroupColor(cat.group);
            return (
              <Link
                key={cat.id}
                href={`/categories/${cat.slug}`}
                className="group relative w-full max-w-[20rem] bg-white dark:bg-slate-800 rounded-2xl border border-silver/80 hover:border-brand/30 dark:hover:border-indigo-400/50 transition-all duration-300 hover:shadow-[0_8px_30px_-12px_rgba(79,70,229,0.15)] dark:hover:shadow-[0_8px_30px_-12px_rgba(0,0,0,0.6)] hover:-translate-y-0.5 overflow-hidden"
              >
                {/* Category image as card header */}
                <div className="relative h-36 overflow-hidden bg-silver/30 flex items-center justify-center">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="lucide lucide-package preview-icon w-12 h-12 text-[#4A4A6A]/40 dark:text-slate-500 group-hover:text-brand/60 dark:group-hover:text-indigo-300/70 transition-colors duration-300"
                  >
                    <path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z" />
                    <path d="M12 22V12" />
                    <polyline points="3.29 7 12 12 20.71 7" />
                    <path d="m7.5 4.27 9 5.15" />
                  </svg>
                  <div className="absolute top-3 left-3">
                    <span className={cn('text-[10px] font-semibold uppercase tracking-wider px-2 py-1 rounded-full shadow-sm', colors.bg, colors.text)}>
                      {cat.group}
                    </span>
                  </div>
                </div>

                <div className="p-4">
                  <h3 className="font-bold text-sm text-[#0A1628] dark:text-slate-100 group-hover:text-brand dark:group-hover:text-indigo-300 transition-colors leading-snug mb-1">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-[#4A4A6A]/80 dark:text-slate-400 leading-relaxed line-clamp-2 mb-3">
                    {cat.description}
                  </p>
                  <div className="flex items-center justify-between pt-3 border-t border-silver/60">
                    <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                      {cat.partCount.toLocaleString()} parts
                    </span>
                    <span className="text-brand/80 dark:text-indigo-300/80 group-hover:text-brand dark:group-hover:text-indigo-300 transition-colors">
                      <ChevronRight className="w-4 h-4" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* View All */}
        <div className="mt-10 text-center">
          <Link
            href="/categories"
            className="inline-flex items-center gap-2 px-8 py-3.5 bg-navy dark:bg-indigo-600 text-white font-semibold rounded-xl hover:bg-[#050C18] dark:hover:bg-indigo-500 transition-all shadow-lg hover:shadow-xl group"
          >
            View All Categories
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>
    </section>
  );
}