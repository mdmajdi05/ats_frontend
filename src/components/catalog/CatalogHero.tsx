import type { ReactNode } from 'react';
import Link from 'next/link';
import CatalogSearch, { type SearchCategoryOption } from '@/components/catalog/CatalogSearch';

export interface CatalogHeroCrumb {
  label: string;
  href?: string;
}

interface CatalogHeroProps {
  breadcrumbs: CatalogHeroCrumb[];
  kicker?: string;
  title: ReactNode;
  description: ReactNode;
  categories?: SearchCategoryOption[];
  basePath?: string;
  searchDefault?: string;
  categoryDefault?: string;
  showCategory?: boolean;
  ribbonTitle?: ReactNode;
  ribbonSubtitle?: string;
  image?: string;
}

const DEFAULT_IMAGE = '/images/categories/hot-gas-path.jpg';

/**
 * Shared product range hero used by /products, category and brand listing pages so
 * the top of every listing page matches.
 */
export default function CatalogHero({
  breadcrumbs,
  kicker = 'GAS TURBINE & INDUSTRIAL SPARE PARTS',
  title,
  description,
  categories = [],
  basePath = '/products',
  searchDefault,
  categoryDefault,
  showCategory = true,
  ribbonTitle = (
    <>
      Gas Turbine &amp;
      <br />
      Industrial Components
    </>
  ),
  ribbonSubtitle = 'OEM | Aftermarket | Repair Support',
  image = DEFAULT_IMAGE,
}: CatalogHeroProps) {
  return (
    <section className="relative h-[520px] min-h-[520px] overflow-visible bg-navy text-white md:h-[360px] md:min-h-[360px]">
      <div
        className="absolute inset-0 bg-cover bg-center md:hidden"
        style={{
          backgroundImage: `linear-gradient(90deg,#0A1628f2,#0A162899),url("${image}")`,
        }}
      />
      <div
        className="absolute inset-y-0 left-[46%] right-0 hidden bg-cover bg-center md:block"
        style={{
          backgroundImage: `linear-gradient(90deg,#0A1628 0%,transparent 28%),url("${image}")`,
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/70 to-transparent md:hidden" />

      <div className="relative z-[1] px-5 py-9 md:px-[7.3%] md:pb-[22px] md:pt-8">
        <nav
          aria-label="Breadcrumb"
          className="mb-2 flex flex-wrap items-center gap-2 text-[11px] font-semibold text-white/60"
        >
          <Link href="/" className="hover:text-white">
            Home
          </Link>
          {breadcrumbs.map((crumb) => (
            <span key={crumb.label} className="flex items-center gap-2">
              <span aria-hidden="true">›</span>
              {crumb.href ? (
                <Link href={crumb.href} className="hover:text-white">
                  {crumb.label}
                </Link>
              ) : (
                <span className="text-orange-light">{crumb.label}</span>
              )}
            </span>
          ))}
        </nav>

        <p className="flex items-center gap-2.5 text-[12px] font-extrabold uppercase leading-[normal] tracking-[1.2px] text-orange-light">
          <i className="h-[2px] w-[31px] bg-orange" /> {kicker}
        </p>

        <h1 className="my-2.5 max-w-4xl text-[34px] font-bold leading-[1.04] tracking-[-1.2px] md:text-[46px] md:leading-[1.02]">
          {title}
        </h1>

        <p className="my-3 max-w-[660px] text-[13px] leading-[1.55] text-white/80 md:text-[15px]">
          {description}
        </p>

        <CatalogSearch
          basePath={basePath}
          categories={categories}
          defaultSearch={searchDefault}
          defaultCategory={categoryDefault}
          showCategory={showCategory}
          className="max-w-[720px]"
        />

        <div className="mt-5 flex flex-wrap gap-x-3 gap-y-3 md:gap-x-8">
          <div className="flex items-center gap-1.5 border-r border-white/20 pr-2.5 last:border-0 md:gap-3 md:pr-[30px]">
            <b className="text-[21px] font-normal leading-none text-orange-light md:text-[28px]">✈</b>
            <span>
              <strong className="block text-[10px] md:text-xs">Global Supply</strong>
              <small className="mt-[3px] block text-[9px] text-white/60 md:text-[10px]">
                Sourcing from trusted OEMs
              </small>
            </span>
          </div>
          <div className="flex items-center gap-1.5 border-r border-white/20 pr-2.5 last:border-0 md:gap-3 md:pr-[30px]">
            <b className="text-[21px] font-normal leading-none text-orange-light md:text-[28px]">♢</b>
            <span>
              <strong className="block text-[10px] md:text-xs">Quality-Assured Parts</strong>
              <small className="mt-[3px] block text-[9px] text-white/60 md:text-[10px]">
                Inspected &amp; verified
              </small>
            </span>
          </div>
          <div className="flex items-center gap-1.5 border-r border-white/20 pr-2.5 last:border-0 md:gap-3 md:pr-[30px]">
            <b className="text-[21px] font-normal leading-none text-orange-light md:text-[28px]">◷</b>
            <span>
              <strong className="block text-[10px] md:text-xs">Quick Quotations</strong>
              <small className="mt-[3px] block text-[9px] text-white/60 md:text-[10px]">
                Get a response fast
              </small>
            </span>
          </div>
        </div>
      </div>

      <div className="absolute bottom-7 right-0 z-[2] hidden border-l-[5px] border-orange bg-navy-light/90 px-8 py-4 pl-[46px] [clip-path:polygon(9%_0,100%_0,100%_100%,0_100%)] md:block">
        <b className="block text-[17px] leading-[1.2]">{ribbonTitle}</b>
        <small className="mt-[5px] block text-[11px] text-white/70">{ribbonSubtitle}</small>
      </div>
    </section>
  );
}
