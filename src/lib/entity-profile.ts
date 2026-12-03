/**
 * Deterministic, data-driven "entity profiles" for category and brand pages.
 *
 * Why this exists
 * ───────────────
 * Every category page used to render the same blocks with only the name swapped,
 * which reads as near-duplicate content to search engines. This module derives
 * a profile from the *actual* product range slice for that category/brand — real
 * counts, real part-number prefixes, real brands, real conditions — and picks a
 * stable layout variant from the slug hash. Two pages never share the same
 * combination of copy structure, stat values and section layout.
 *
 * Everything is pure and deterministic (no `Math.random`, no `Date.now`), so the
 * server-rendered HTML is stable between builds and crawl-safe.
 */

import type { Product } from '@/types';
import { getCategories, partTypeName, type BrandSummary, type CategorySummary } from './catalog-data';

export type EntityVariant = 0 | 1 | 2;

export interface ProfileStat {
  label: string;
  value: string;
  note: string;
}

export interface ProfileRange {
  label: string;
  count: number;
}

export interface ProfileFaq {
  question: string;
  answer: string;
}

export interface EntityProfile {
  variant: EntityVariant;
  eyebrow: string;
  heading: string;
  intro: string;
  stats: ProfileStat[];
  highlights: string[];
  ranges: ProfileRange[];
  notes: string[];
  faqs: ProfileFaq[];
}

/* ─────────────────────────────────────────────────────────────
   Deterministic helpers
   ───────────────────────────────────────────────────────────── */

function hash(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function entityVariant(seed: string): EntityVariant {
  return (hash(seed) % 3) as EntityVariant;
}

function pick<T>(list: T[], seed: string, offset = 0): T {
  return list[(hash(seed) + offset) % list.length];
}

function countBy(products: Product[], key: (product: Product) => string): Map<string, number> {
  const map = new Map<string, number>();
  for (const product of products) {
    const value = key(product);
    if (!value) continue;
    map.set(value, (map.get(value) ?? 0) + 1);
  }
  return map;
}

function topEntries(map: Map<string, number>, limit: number): Array<[string, number]> {
  return [...map.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, limit);
}

function partPrefix(partNumber: string): string {
  const match = partNumber.toUpperCase().match(/[A-Z0-9]{3}/);
  return match ? match[0] : partNumber.slice(0, 3).toUpperCase();
}

function partRanges(products: Product[], limit = 8): ProfileRange[] {
  return topEntries(countBy(products, (product) => partPrefix(product.partNumber)), limit).map(
    ([label, count]) => ({ label, count }),
  );
}

function formatList(values: string[], limit = 3): string {
  const shown = values.slice(0, limit);
  if (shown.length === 0) return '';
  if (shown.length === 1) return shown[0];
  if (shown.length === 2) return `${shown[0]} and ${shown[1]}`;
  return `${shown.slice(0, -1).join(', ')} and ${shown[shown.length - 1]}`;
}

function samplePartNumbers(products: Product[], limit = 3): string {
  const unique = [...new Set(products.map((product) => product.partNumber))];
  return formatList(unique, limit);
}

function conditionSummary(products: Product[]): string {
  const counts = topEntries(countBy(products, (product) => product.condition), 4);
  return counts.map(([label, count]) => `${label} (${count.toLocaleString('en-US')})`).join(', ');
}

function stockSummary(products: Product[]): string {
  const counts = topEntries(countBy(products, (product) => product.stockStatus), 4);
  return counts.map(([label, count]) => `${label} (${count.toLocaleString('en-US')})`).join(', ');
}

const money = (value: number) => value.toLocaleString('en-US');

/* ─────────────────────────────────────────────────────────────
   Category profile
   ───────────────────────────────────────────────────────────── */

export function buildCategoryProfile(
  category: CategorySummary,
  products: Product[],
): EntityProfile {
  const seed = `category:${category.slug}`;
  const variant = entityVariant(seed);
  const total = products.length;
  const brandCounts = countBy(products, (product) => product.manufacturer);
  const typeCounts = countBy(products, (product) => partTypeName(product.fsg));
  const topBrands = topEntries(brandCounts, 4);
  const topTypes = topEntries(typeCounts, 4);
  const ranges = partRanges(products);
  const inStock = products.filter((product) => product.stockStatus === 'In Stock').length;
  const samples = samplePartNumbers(products);

  const highlights = category.features.length
    ? category.features.slice(0, 6)
    : topTypes.map(([label, count]) => `${label} — ${money(count)} listed part numbers`);

  const introTemplates = [
    `${category.name} covers ${money(total)} listed part numbers from ${brandCounts.size} manufacturers across ${typeCounts.size} part-type groups. Typical entries include ${samples}, with availability and documentation confirmed at quote stage.`,
    `The ${category.name.toLowerCase()} range currently holds ${money(total)} product entries from ${brandCounts.size} brands. Frequently requested items include ${samples}, and the category spans ${typeCounts.size} distinct part-type groups.`,
    `Across ${brandCounts.size} manufacturers, we list ${money(total)} ${category.name.toLowerCase()} part numbers in ${typeCounts.size} part-type groups — ${samples} among them — each quoted against your equipment model and required condition.`,
  ];

  const intro =
    total > 0
      ? pick(introTemplates, seed)
      : `${category.name} is a sourcing-led category: no part numbers are listed in the public product range yet, so requirements are reviewed individually against the equipment model, drawing reference and acceptable condition. Send the details and the team will confirm what can be sourced.`;

  const stats: ProfileStat[] = [
    {
      label: 'Listed part numbers',
      value: money(total),
      note: total > 0 ? `across ${category.group.toLowerCase()}` : 'quote-based sourcing',
    },
    {
      label: 'Manufacturers',
      value: String(brandCounts.size),
      note: topBrands.length ? formatList(topBrands.map(([name]) => name), 2) : 'OEM & aftermarket',
    },
    {
      label: 'Part-type groups',
      value: String(typeCounts.size),
      note: topTypes.length ? formatList(topTypes.map(([name]) => name), 2) : 'mixed components',
    },
    {
      label: 'Ready to ship',
      value: money(inStock),
      note: inStock > 0 ? 'in-stock lines at time of listing' : 'availability confirmed by quote',
    },
  ];

  const notes = [
    topBrands.length
      ? `Most listed ${category.short} lines come from ${formatList(topBrands.map(([name, count]) => `${name} (${money(count)})`), 3)}.`
      : `Brand coverage for ${category.short} is confirmed per requirement rather than pre-listed.`,
    total > 0
      ? `Condition mix on listed lines: ${conditionSummary(products)}.`
      : `Condition options are agreed per part — new, refurbished, overhauled or serviceable as available.`,
    total > 0
      ? `Availability snapshot: ${stockSummary(products)}.`
      : `Lead time depends on the sourcing route; urgent AOG-style requests are reviewed first.`,
    `Part numbers in this category cluster around the ${ranges.length ? ranges.map((range) => range.label).slice(0, 4).join(', ') : 'OEM'} prefixes, which helps narrow a search when the full number is not known.`,
  ];

  const faqs: ProfileFaq[] = [
    {
      question: `How many ${category.short} part numbers are listed?`,
      answer:
        total > 0
          ? `The product range currently lists ${money(total)} ${category.name.toLowerCase()} part numbers from ${brandCounts.size} manufacturers${samples ? `, including ${samples}` : ''}. Counts change as inventory is added, so search the category or send the exact part number for a live check.`
          : `No ${category.name.toLowerCase()} part numbers are published in the product range yet. Send the part number, equipment model and quantity and the sourcing team will confirm what is available.`,
    },
    {
      question: `Which brands are available in ${category.name}?`,
      answer: topBrands.length
        ? `Listed brands include ${formatList(topBrands.map(([name, count]) => `${name} (${money(count)})`), 4)}. If your required manufacturer is not shown, request a sourcing review — coverage is not limited to the listed brands.`
        : `Brand coverage is confirmed per requirement. Share the OEM name and part number and the team will review OEM, aftermarket and repair options.`,
    },
    {
      question: `What conditions can I request for ${category.short} parts?`,
      answer:
        total > 0
          ? `Listed condition mix is ${conditionSummary(products)}. You can request a specific condition in the quote form; the team confirms what is genuinely available for that part number rather than substituting silently.`
          : `New, refurbished, overhauled and serviceable options can be reviewed depending on the part. State the acceptable condition and any documentation requirements in your request.`,
    },
    {
      question: `How do I get a quote for a ${category.short} part?`,
      answer: `Send the part number${samples ? ` (for example ${samples.split(' and ')[0]})` : ''}, equipment model, quantity and needed-by date to sales@aeroturbinespare.com. Include the acceptable condition and any certificate or traceability requirements so the reply covers fitment, documentation and lead time.`,
    },
  ];

  const headings = [
    `${category.name} sourcing snapshot`,
    `Inside the ${category.short} range`,
    `${category.short} parts at a glance`,
  ];

  return {
    variant,
    eyebrow: category.group,
    heading: pick(headings, seed),
    intro,
    stats,
    highlights,
    ranges,
    notes,
    faqs,
  };
}

/* ─────────────────────────────────────────────────────────────
   Brand profile
   ───────────────────────────────────────────────────────────── */

export function buildBrandProfile(brand: BrandSummary, products: Product[]): EntityProfile {
  const seed = `brand:${brand.slug}`;
  const variant = entityVariant(seed);
  const total = products.length;
  const categoryCounts = countBy(products, (product) => product.category);
  const typeCounts = countBy(products, (product) => partTypeName(product.fsg));
  const topCategories = topEntries(categoryCounts, 4).map(([slug, count]) => ({
    slug,
    count,
    name: getCategories().find((category) => category.slug === slug)?.short ?? slug,
  }));
  const topTypes = topEntries(typeCounts, 4);
  const ranges = partRanges(products);
  const conditions = topEntries(countBy(products, (product) => product.condition), 4);
  const samples = samplePartNumbers(products);
  const inStock = products.filter((product) => product.stockStatus === 'In Stock').length;

  const highlights = [
    topCategories.length
      ? `Category spread: ${topCategories.map((category) => `${category.name} (${money(category.count)})`).join(', ')}.`
      : `Category coverage is confirmed per part number.`,
    topTypes.length
      ? `Part-type focus: ${topTypes.map(([label, count]) => `${label} (${money(count)})`).join(', ')}.`
      : `Part-type coverage is confirmed per requirement.`,
    conditions.length
      ? `Condition options: ${conditions.map(([label, count]) => `${label} (${money(count)})`).join(', ')}.`
      : `Condition options are agreed per part.`,
    ranges.length
      ? `Part-number prefixes in this brand range: ${ranges.map((range) => `${range.label} (${money(range.count)})`).join(', ')}.`
      : `Part-number structure varies by platform and OEM release.`,
  ];

  const introTemplates = [
    `${brand.name} coverage spans ${money(total)} listed part numbers across ${categoryCounts.size} product categories and ${typeCounts.size} part-type groups. Representative numbers include ${samples}, quoted against your model, condition and documentation requirements.`,
    `We list ${money(total)} ${brand.name} part numbers in ${categoryCounts.size} categories. Common requests include ${samples}, with ${inStock.toLocaleString('en-US')} lines shown as in stock at listing time.`,
    `${brand.name} parts in the product range: ${money(total)} numbers, ${typeCounts.size} part-type groups and ${categoryCounts.size} product categories — ${samples} among the listed items — supplied on a quote-by-quote basis.`,
  ];

  const intro =
    total > 0
      ? pick(introTemplates, seed)
      : `${brand.name} is handled as a sourcing request: no part numbers are published under this brand yet, so the team reviews each requirement against the OEM drawing, model and acceptable condition before quoting.`;

  const stats: ProfileStat[] = [
    {
      label: 'Listed part numbers',
      value: money(total),
      note: total > 0 ? 'product entries under this brand' : 'quote-based sourcing',
    },
    {
      label: 'Product categories',
      value: String(categoryCounts.size),
      note: topCategories.length ? formatList(topCategories.map((category) => category.name), 2) : 'mixed categories',
    },
    {
      label: 'Part-type groups',
      value: String(typeCounts.size),
      note: topTypes.length ? formatList(topTypes.map(([name]) => name), 2) : 'mixed components',
    },
    {
      label: 'In stock at listing',
      value: money(inStock),
      note: inStock > 0 ? 'confirmed again at quote stage' : 'availability confirmed by quote',
    },
  ];

  const notes = [
    total > 0
      ? `${brand.name} lines are spread across ${categoryCounts.size} categories, led by ${formatList(topCategories.map((category) => `${category.name} (${money(category.count)})`), 3)}.`
      : `${brand.name} coverage is reviewed per requirement rather than pre-listed.`,
    total > 0
      ? `Condition mix: ${conditionSummary(products)}.`
      : `Condition is agreed per part after the sourcing route is confirmed.`,
    total > 0
      ? `Availability snapshot: ${stockSummary(products)}.`
      : `Lead time is confirmed once a source is identified.`,
    `Cross-reference and superseded numbers are checked where the OEM data allows; include any alternate numbers you already hold to speed up verification.`,
  ];

  const faqs: ProfileFaq[] = [
    {
      question: `How many ${brand.name} part numbers are listed?`,
      answer:
        total > 0
          ? `The product range lists ${money(total)} ${brand.name} part numbers across ${categoryCounts.size} product categories${samples ? `, including ${samples}` : ''}. Because inventory moves, confirm the exact number with a quote request rather than relying on the listed count alone.`
          : `No ${brand.name} part numbers are published in the product range yet. Send the part number and equipment details and the team will review sourcing options.`,
    },
    {
      question: `Which ${brand.name} categories can you supply?`,
      answer: topCategories.length
        ? `Listed coverage includes ${formatList(topCategories.map((category) => `${category.name} (${money(category.count)})`), 4)}. Coverage outside these categories can still be reviewed on request.`
        : `Coverage is reviewed per requirement. Share the part number, model and quantity for a sourcing check.`,
    },
    {
      question: `Are the ${brand.name} parts OEM or aftermarket?`,
      answer: `Both routes are reviewed depending on the part and your requirement. The quote states the sourcing route, condition and available documentation so you can decide whether it meets your maintenance or certification needs.`,
    },
    {
      question: `How do I request a ${brand.name} quote?`,
      answer: `Email the part number${samples ? ` (for example ${samples.split(' and ')[0]})` : ''}, equipment model, quantity, acceptable condition and needed-by date to sales@aeroturbinespare.com. Add any cross-reference numbers and certificate requirements to avoid a second round of questions.`,
    },
  ];

  const headings = [
    `${brand.name} sourcing snapshot`,
    `Inside the ${brand.name} range`,
    `${brand.name} parts at a glance`,
  ];

  return {
    variant,
    eyebrow: 'OEM & INDUSTRIAL SPARE PARTS',
    heading: pick(headings, seed),
    intro,
    stats,
    highlights,
    ranges,
    notes,
    faqs,
  };
}
