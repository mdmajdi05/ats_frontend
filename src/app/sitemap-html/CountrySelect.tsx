'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Globe, ChevronDown } from 'lucide-react';
import { COUNTRIES, COUNTRY_CODES } from '@/lib/countries';

/**
 * Country picker for the HTML sitemap.
 *
 * Selection ko `?country=<code>` query param me push karta hai (server component
 * dobara render hota hai), aur page ko wapas 1 par reset kar deta hai.
 */
export default function CountrySelect({ value }: { value: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <div className="relative inline-flex items-center">
      <Globe className="absolute left-3.5 w-4 h-4 text-orange pointer-events-none" />
      <select
        aria-label="Select a country"
        value={value}
        disabled={isPending}
        onChange={(e) => {
          const code = e.target.value;
          startTransition(() => {
            router.push(`/sitemap-html?country=${encodeURIComponent(code)}&page=1`);
          });
        }}
        className="appearance-none cursor-pointer rounded-xl bg-white text-navy border border-white/20 pl-10 pr-10 py-3 text-sm font-semibold shadow-lg focus:outline-none focus:ring-2 focus:ring-orange/50 disabled:opacity-60 transition-opacity"
      >
        {COUNTRY_CODES.map((code) => (
          <option key={code} value={code}>
            {COUNTRIES[code].flag} {COUNTRIES[code].name}
          </option>
        ))}
      </select>
      <ChevronDown className="absolute right-3.5 w-4 h-4 text-slate-400 pointer-events-none" />
    </div>
  );
}
