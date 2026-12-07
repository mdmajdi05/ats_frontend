import Link from 'next/link';
import { REGIONS, getCountry } from '@/lib/countries';
import { SITE_EMAIL } from '@/lib/constants';

/**
 * Small, visible market strip rendered on every `/{country}/...` page.
 *
 * Besides helping visitors, it gives each country URL genuine local context
 * (market, region, quote desk) so the localized metadata describes content
 * that is actually on the page.
 */
export default function CountryServingStrip({ country: code }: { country: string }) {
  const cfg = getCountry(code);
  if (!cfg || cfg.code !== code) return null;

  const region = REGIONS[cfg.region]?.label ?? 'Global';

  return (
    <div className="hidden border-b border-silver/70 bg-navy/95 text-white lg:block">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-2 text-[11px] sm:px-6 lg:px-10">
        <p className="flex flex-wrap items-center gap-2">
          <span aria-hidden="true" className="text-base leading-none">
            {cfg.flag}
          </span>
          <span className="font-extrabold uppercase tracking-[0.12em] text-orange-light">
            {cfg.name} market
          </span>
          <span className="text-white/60">·</span>
          <span className="text-white/75">{region} sourcing &amp; quote support</span>
          <span className="text-white/60">·</span>
          <span className="text-white/75">{cfg.currency} enquiries welcome</span>
        </p>
        <p className="flex items-center gap-2 text-white/75">
          <span className="hidden sm:inline">Direct sales desk:</span>
          <a href={`https://mail.google.com/mail/?view=cm&fs=1&to=${SITE_EMAIL}`} className="font-bold text-white hover:text-orange-light" target="_blank">
            {SITE_EMAIL}
          </a>
          <Link href="/contact" className="text-white/60 underline-offset-2 hover:text-white hover:underline">
            Contact
          </Link>
        </p>
      </div>
    </div>
  );
}
