export type CountryTier = 'global' | 'exceptional' | 'very-high' | 'high'

export type CountryRegion =
  | 'global'
  | 'north-america'
  | 'europe'
  | 'asia-pacific'
  | 'middle-east'
  | 'latin-america'

export interface Country {
  code: string
  name: string
  region: CountryRegion
  currency: string
  locale: string
  phonePrefix: string
  flag: string
  priority: number
  tier: CountryTier
}

// Ordered by priority (highest first)
export const COUNTRIES: Record<string, Country> = {
  // ── Global (default) ──
  global: { code: 'global', name: 'Global', region: 'global', currency: 'USD', locale: 'en_US', phonePrefix: '', flag: '🌐', priority: 100, tier: 'global' },

  // ── Exceptional ──
  us: { code: 'us', name: 'United States', region: 'north-america', currency: 'USD', locale: 'en_US', phonePrefix: '+1', flag: '🇺🇸', priority: 98, tier: 'exceptional' },
  jp: { code: 'jp', name: 'Japan', region: 'asia-pacific', currency: 'JPY', locale: 'ja_JP', phonePrefix: '+81', flag: '🇯🇵', priority: 94, tier: 'exceptional' },
  kr: { code: 'kr', name: 'South Korea', region: 'asia-pacific', currency: 'KRW', locale: 'ko_KR', phonePrefix: '+82', flag: '🇰🇷', priority: 93, tier: 'exceptional' },
  ae: { code: 'ae', name: 'UAE', region: 'middle-east', currency: 'AED', locale: 'ar_AE', phonePrefix: '+971', flag: '🇦🇪', priority: 92, tier: 'exceptional' },
  sa: { code: 'sa', name: 'Saudi Arabia', region: 'middle-east', currency: 'SAR', locale: 'ar_SA', phonePrefix: '+966', flag: '🇸🇦', priority: 91, tier: 'exceptional' },

  // ── Very high ──
  de: { code: 'de', name: 'Germany', region: 'europe', currency: 'EUR', locale: 'de_DE', phonePrefix: '+49', flag: '🇩🇪', priority: 90, tier: 'very-high' },
  fr: { code: 'fr', name: 'France', region: 'europe', currency: 'EUR', locale: 'fr_FR', phonePrefix: '+33', flag: '🇫🇷', priority: 89, tier: 'very-high' },
  au: { code: 'au', name: 'Australia', region: 'asia-pacific', currency: 'AUD', locale: 'en_AU', phonePrefix: '+61', flag: '🇦🇺', priority: 88, tier: 'very-high' },
  ca: { code: 'ca', name: 'Canada', region: 'north-america', currency: 'CAD', locale: 'en_CA', phonePrefix: '+1', flag: '🇨🇦', priority: 87, tier: 'very-high' },
  sg: { code: 'sg', name: 'Singapore', region: 'asia-pacific', currency: 'SGD', locale: 'en_SG', phonePrefix: '+65', flag: '🇸🇬', priority: 86, tier: 'very-high' },
  nl: { code: 'nl', name: 'Netherlands', region: 'europe', currency: 'EUR', locale: 'nl_NL', phonePrefix: '+31', flag: '🇳🇱', priority: 84, tier: 'very-high' },
  gb: { code: 'gb', name: 'United Kingdom', region: 'europe', currency: 'GBP', locale: 'en_GB', phonePrefix: '+44', flag: '🇬🇧', priority: 83, tier: 'very-high' },
  tw: { code: 'tw', name: 'Taiwan', region: 'asia-pacific', currency: 'TWD', locale: 'zh_TW', phonePrefix: '+886', flag: '🇹🇼', priority: 82, tier: 'very-high' },
  my: { code: 'my', name: 'Malaysia', region: 'asia-pacific', currency: 'MYR', locale: 'ms_MY', phonePrefix: '+60', flag: '🇲🇾', priority: 81, tier: 'very-high' },

  // ── High ──
  il: { code: 'il', name: 'Israel', region: 'middle-east', currency: 'ILS', locale: 'he_IL', phonePrefix: '+972', flag: '🇮🇱', priority: 80, tier: 'high' },
  ie: { code: 'ie', name: 'Ireland', region: 'europe', currency: 'EUR', locale: 'en_IE', phonePrefix: '+353', flag: '🇮🇪', priority: 79, tier: 'high' },
  br: { code: 'br', name: 'Brazil', region: 'latin-america', currency: 'BRL', locale: 'pt_BR', phonePrefix: '+55', flag: '🇧🇷', priority: 76, tier: 'high' },
  se: { code: 'se', name: 'Sweden', region: 'europe', currency: 'SEK', locale: 'sv_SE', phonePrefix: '+46', flag: '🇸🇪', priority: 75, tier: 'high' },
  fi: { code: 'fi', name: 'Finland', region: 'europe', currency: 'EUR', locale: 'fi_FI', phonePrefix: '+358', flag: '🇫🇮', priority: 74, tier: 'high' },
  no: { code: 'no', name: 'Norway', region: 'europe', currency: 'NOK', locale: 'nb_NO', phonePrefix: '+47', flag: '🇳🇴', priority: 72, tier: 'high' },
  dk: { code: 'dk', name: 'Denmark', region: 'europe', currency: 'DKK', locale: 'da_DK', phonePrefix: '+45', flag: '🇩🇰', priority: 70, tier: 'high' },
  es: { code: 'es', name: 'Spain', region: 'europe', currency: 'EUR', locale: 'es_ES', phonePrefix: '+34', flag: '🇪🇸', priority: 69, tier: 'high' },
  pl: { code: 'pl', name: 'Poland', region: 'europe', currency: 'PLN', locale: 'pl_PL', phonePrefix: '+48', flag: '🇵🇱', priority: 67, tier: 'high' },
}

export const DEFAULT_COUNTRY = 'global'

export const COUNTRY_COOKIE = 'ats_country'

// The default "Global" entry, for selectors that pin it above the regional groups
export const GLOBAL_COUNTRY: Country = COUNTRIES[DEFAULT_COUNTRY]

// Sorted by priority (highest first), regardless of object key order.
// Global (priority 100) is always first.
export const COUNTRIES_BY_PRIORITY: Country[] = Object.values(COUNTRIES).sort(
  (a, b) => b.priority - a.priority
)

// Real countries only (everything except Global)
export const REAL_COUNTRIES: Country[] = COUNTRIES_BY_PRIORITY.filter(
  (c) => c.code !== DEFAULT_COUNTRY
)

// Country codes in priority order (Global first)
export const COUNTRY_CODES = COUNTRIES_BY_PRIORITY.map((c) => c.code)

export const TIERS: Record<CountryTier, { label: string; order: number; minScore: number }> = {
  'global': { label: 'Global', order: -1, minScore: 100 },
  'exceptional': { label: 'Exceptional', order: 0, minScore: 91 },
  'very-high': { label: 'Very High', order: 1, minScore: 81 },
  'high': { label: 'High', order: 2, minScore: 67 },
}

export const getCountriesByTier = (tier: CountryTier): Country[] =>
  COUNTRIES_BY_PRIORITY.filter((c) => c.tier === tier)

// Global first, then North America, Europe, and the rest
export const REGIONS: Record<CountryRegion, { label: string; order: number }> = {
  'global': { label: 'Global', order: -1 },
  'north-america': { label: 'North America', order: 0 },
  'europe': { label: 'Europe', order: 1 },
  'asia-pacific': { label: 'Asia-Pacific', order: 2 },
  'middle-east': { label: 'Middle East', order: 3 },
  'latin-america': { label: 'Latin America', order: 4 },
}

export function getCountry(code: string): Country {
  return COUNTRIES[code] || COUNTRIES[DEFAULT_COUNTRY]
}

// Groups real countries by region. Global is excluded, so render it
// separately (GLOBAL_COUNTRY) above the groups.
export function getCountriesByRegion(): Record<string, Country[]> {
  const grouped: Record<string, Country[]> = {}

  // Seed keys in REGIONS order so iteration is always North America, Europe, ...
  const regionKeys = (Object.keys(REGIONS) as CountryRegion[])
    .filter((key) => key !== 'global')
    .sort((a, b) => REGIONS[a].order - REGIONS[b].order)
  for (const key of regionKeys) grouped[key] = []

  for (const c of REAL_COUNTRIES) {
    grouped[c.region].push(c)
  }

  for (const key of regionKeys) {
    if (grouped[key].length === 0) delete grouped[key]
    else grouped[key].sort((a, b) => a.name.localeCompare(b.name))
  }
  return grouped
}