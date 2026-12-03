import type { Metadata } from 'next';
import { headers } from 'next/headers';
import {
  COUNTRIES,
  COUNTRY_CODES,
  REGIONS,
  getCountry,
  type Country,
} from '@/lib/countries';
import { SITE_URL, SEO_DESC_MAX, SEO_TITLE_SEGMENT_MAX } from '@/lib/constants';
import { clampDescription, clampTitle, stripBrandSuffix } from '@/lib/seo';
/**
 * Country-aware SEO layer.
 *
 * Every `/{country}/...` URL gets its own title, description, canonical and
 * hreflang set. The visible page also carries a small localized service strip
 * (see `CountryServingStrip`) so the variant is not a thin duplicate: it tells
 * the visitor which market the page is for and how to reach the sales desk.
 *
 * `us` is the default market — un-prefixed URLs remain the x-default.
 */

export function isCountryCode(value?: string): value is string {
  return Boolean(value && Object.prototype.hasOwnProperty.call(COUNTRIES, value));
}

/**
 * The proxy invisibly rewrites un-prefixed public URLs to the visitor's
 * country page and marks the request with `x-original-path`. Those responses
 * must keep the x-default metadata even though a country segment renders
 * them — otherwise `/about` would self-canonicalise to `/us/about`.
 */
export async function isRewrittenCountryRequest(): Promise<boolean> {
  const requestHeaders = await headers();
  return Boolean(requestHeaders.get('x-original-path'));
}

/** Canonical, absolute URL for a country-prefixed path. */
export function countryUrl(country: string, path = '/'): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${SITE_URL}/${country}${clean === '/' ? '' : clean}`;
}

/** x-default (un-prefixed) absolute URL for a path. */
export function defaultUrl(path = '/'): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${SITE_URL}${clean === '/' ? '' : clean}`;
}

function localeTag(country: Country): string {
  // COUNTRIES stores locales as `en_US`, `de_AT`, … — hreflang uses `en-US`.
  return country.locale.replace(/_/g, '-');
}

/**
 * Full hreflang map: one localized alternate per country plus x-default.
 * All alternates are real, indexable URLs (the country segment is no longer
 * redirected away) and every one self-references its own canonical.
 */
export function countryHreflang(path: string): Record<string, string> {
  const languages: Record<string, string> = {};
  for (const code of COUNTRY_CODES) {
    languages[localeTag(getCountry(code))] = countryUrl(code, path);
  }
  languages['x-default'] = defaultUrl(path);
  return languages;
}

const TRAILING_SEPARATOR = /[\s\-–—:|&,·•]+$/u;

/**
 * Trim to a word boundary without adding an ellipsis. Used to make room for
 * the country qualifier inside the strict 41-char title-segment budget.
 * A dangling separator is removed so `Products –` + ` in Germany` never
 * becomes `Products – in Germany`.
 */
function fitText(value: string, maxLen: number): string {
  const text = value.trim().replace(TRAILING_SEPARATOR, '');
  if (text.length <= maxLen) return text;
  const cut = text.slice(0, maxLen);
  const lastSpace = cut.lastIndexOf(' ');
  const fitted = lastSpace > maxLen * 0.6 ? cut.slice(0, lastSpace) : cut;
  return fitted.replace(TRAILING_SEPARATOR, '').trimEnd();
}

function titleFrom(metadata: Metadata): string {
  if (typeof metadata.title === 'string') return metadata.title;
  if (metadata.title && typeof metadata.title === 'object' && 'default' in metadata.title) {
    return String(metadata.title.default ?? '');
  }
  return '';
}

export interface LocalizeCountryMetaOptions {
  /** Extra keywords appended to the page keywords. */
  keywords?: string[];
  /** Override localized title suffix (defaults to the country name). */
  placeSuffix?: string;
  /** Force a custom description tail instead of the standard market line. */
  descriptionTail?: string;
}

/**
 * Turn any page metadata into its country-specific counterpart.
 *
 * The page keeps its own topic (title/description from the canonical page)
 * and gains a market qualifier, e.g.
 *   "LM2500 Turbine Parts in Germany" + "… | AeroTurbineSpare"
 */
export function localizeCountryMetadata(
  base: Metadata,
  country: string,
  path: string,
  options: LocalizeCountryMetaOptions = {},
): Metadata {
  const cfg = getCountry(country);
  if (!isCountryCode(country)) return base;

  const baseTitle = stripBrandSuffix(titleFrom(base))
    .replace(/…+$/, '')
    .replace(/\s+/g, ' ')
    .trim();
  const region = REGIONS[cfg.region]?.label ?? 'Global';
  const suffix = options.placeSuffix || cfg.name;
  const titleTail = ` in ${suffix}`;
  const titleRoom = Math.max(12, SEO_TITLE_SEGMENT_MAX - titleTail.length);
  const localizedTitle = clampTitle(
    `${fitText(baseTitle || 'Gas Turbine Parts', titleRoom)}${titleTail}`,
    SEO_TITLE_SEGMENT_MAX,
  );

  const tail =
    options.descriptionTail ??
    `AeroTurbineSpare supports turbine operators, MRO teams and part hunters in ${cfg.name} (${region}) with part-number search, condition options and quote-led sourcing.`;

  const descRoom = Math.max(60, SEO_DESC_MAX - tail.length - 1);
  const baseDescription = (base.description ?? '')
    .toString()
    .replace(/…+$/, '')
    .replace(/\s+/g, ' ')
    .trim();
  const localizedDescription = clampDescription(
    `${fitText(baseDescription, descRoom)} ${tail}`.trim(),
  );

  const keywords = new Set<string>();
  const rawKeywords = base.keywords;
  if (Array.isArray(rawKeywords)) rawKeywords.forEach((k) => keywords.add(k));
  else if (typeof rawKeywords === 'string') {
    rawKeywords
      .split(',')
      .map((k) => k.trim())
      .filter(Boolean)
      .forEach((k) => keywords.add(k));
  }
  keywords.add(`${cfg.name} gas turbine parts`);
  keywords.add(`turbine spare parts ${cfg.code}`);
  keywords.add(`${region} turbine parts supplier`);
  (options.keywords ?? []).forEach((k) => keywords.add(k));

  const canonical = countryUrl(country, path);
  const ogBase = base.openGraph;
  const ogObject = ogBase && typeof ogBase === 'object' && !Array.isArray(ogBase) ? ogBase : {};
  const twitterBase = base.twitter;
  const twitterObject =
    twitterBase && typeof twitterBase === 'object' && !Array.isArray(twitterBase) ? twitterBase : {};

  return {
    ...base,
    title: localizedTitle,
    description: localizedDescription,
    keywords: [...keywords],
    alternates: {
      canonical,
      languages: {
        ...countryHreflang(path),
      },
    },
    openGraph: {
      ...ogObject,
      title: localizedTitle,
      description: localizedDescription,
      url: canonical,
      locale: cfg.locale,
      siteName: 'AeroTurbineSpare',
      type: 'website',
    },
    twitter: {
      ...twitterObject,
      card: 'summary_large_image',
      title: localizedTitle,
      description: localizedDescription,
    },
    robots: base.robots ?? { index: true, follow: true },
  };
}

/**
 * GenerateMetadata factory used by country mirror pages.
 *
 * Accepts a static `metadata` object or an existing `generateMetadata`
 * function, resolves the URL path from route params, then localizes it.
 */
export function withCountryMetadata<Props>(
  source: Metadata | ((props: Props) => Metadata | Promise<Metadata>),
  resolvePath: string | ((params: Record<string, string | string[] | undefined>) => string),
  options?: LocalizeCountryMetaOptions,
) {
  return async (props: Props): Promise<Metadata> => {
    const routeParams = (props as { params?: Promise<Record<string, string | string[] | undefined>> }).params;
    const resolvedParams = (await routeParams) ?? {};
    const rawCountry = resolvedParams.country;
    const country = Array.isArray(rawCountry) ? rawCountry[0] : rawCountry;
    const base = typeof source === 'function' ? await source(props) : source;
    const path =
      typeof resolvePath === 'function' ? resolvePath(resolvedParams) : resolvePath;

    if (!isCountryCode(country) || (await isRewrittenCountryRequest())) return base;
    return localizeCountryMetadata(base, country, path, options);
  };
}

/** Resolve common dynamic route params into a canonical path. */
export function pathFromParams(
  template: string,
  params: Record<string, string | string[] | undefined>,
): string {
  return template.replace(/\[([^\]]+)\]/g, (_, key: string) => {
    const value = params[key];
    const first = Array.isArray(value) ? value[0] : value;
    return first ?? '';
  });
}
