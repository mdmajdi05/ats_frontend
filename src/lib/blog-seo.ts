// ─── Blog SEO Content Generator ─────────────────────────────────────────────
// One place that turns a product into:
//   short-tail keywords, long-tail keywords, rank-ready title options,
//   meta description, content outline, and ready-to-paste blog HTML with
//   internal links baked in (blog -> product -> RFQ / contact / home).

export const TITLE_MAX = 60;
export const DESC_MAX = 160;

export interface BlogProduct {
  id: string;
  slug?: string;
  partNumber: string;
  nsn?: string;
  cage?: string;
  description?: string;
  shortDescription?: string;
  manufacturer?: string;
  category?: string;
  condition?: string;
  tags?: string[];
}

export interface Generated {
  short: string[];
  long: string[];
  titles: string[];
  description: string;
  cat: string;
  mfg: string;
  part: string;
  focusKw: string;
}

export interface OutlineSection {
  h2: string;
  intro: string;
  bullets: string[];
  internal: string; // "url|label|desc"
}

// ─── small helpers ──────────────────────────────────────────────────────────
function titleCase(s: string): string {
  return s
    .split(/\s+/)
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : w))
    .join(' ');
}

// ─── keywords + title + description ─────────────────────────────────────────
export function generate(model: BlogProduct, focusKw = ''): Generated {
  const part = (model.partNumber || '').trim();
  const mfg = (model.manufacturer || 'turbine').trim();
  const isVarious = mfg.toLowerCase() === 'various';
  const cat = cleanTag(model.category || '').toLowerCase() || 'gas turbine';
  const shortDesc = (model.shortDescription || model.description || 'turbine spare parts')
    .replace(/[.,;:]+/g, '')
    .trim();
  const tagWords = (model.tags || []).map(cleanTag).map((t) => t.toLowerCase());
  const base =
    tagWords.find((t) => /turbine|blade|nozzle|liner|combust|shroud|rotor|disc/.test(t)) ||
    (cat === 'hot-stock' ? 'turbine spare' : cat);
  const tail = nsnTail(model);
  const mfgLow = isVarious ? '' : mfg.toLowerCase() + ' ';

  // Short-tail (head terms)
  const short = uniq([
    base,
    'gas turbine parts',
    ...(isVarious ? [] : [`${mfg} turbine parts`]),
    'turbine spare parts',
    'turbine parts supplier',
  ]);

  // Long-tail (user-search, transactional, question style)
  const long = uniq([
    ...(part ? [`${part} turbine spare part`, `${part} for sale`, `${part} spare part price`] : []),
    ...(tail ? [`${tail} ${base} parts`] : []),
    `${cat} spare parts for sale`,
    `best ${mfgLow}turbine parts supplier`,
    `buy ${mfgLow}${base} parts online`,
    `${base} for gas turbine overhaul`,
    `where to buy ${base} spare parts`,
    ...(shortDesc ? [`${shortDesc.toLowerCase()} - ${mfg} spare parts`] : []),
    `${cat} parts with OEM cross reference`,
    ...(focusKw ? [focusKw] : []),
  ]);

  // Title options (keyword first, <=60 chars, no AI-style words)
  const kw = shortDesc.split(' ').slice(0, 3).join(' ').toLowerCase();
  const titles = uniq([
    ...(kw
      ? [
          titleCase(`${kw} - ${isVarious ? 'Turbine' : mfg} Spare Parts`),
          titleCase(`${kw} for Sale | ${isVarious ? 'Gas Turbine' : mfg} Parts`),
        ]
      : []),
    titleCase(`${base} Parts - ${isVarious ? 'Turbine Parts Sourcing' : mfg + ' Supply'}`),
    titleCase(`How to Source ${base} Spare Parts`),
    titleCase(`${isVarious ? '' : mfg + ' '}Turbine Spare Parts`),
  ]);

  // Description (<=160, keyword first)
  const description = (() => {
    const lead = shortDesc ? titleCase(shortDesc) : 'Gas turbine spare parts';
    let d = `${lead}. Request sourcing information for ${base}${part ? ` (PN ${part})` : ''}. Include your turbine model and application details for review.`;
    if (d.length > DESC_MAX) d = `${d.slice(0, DESC_MAX - 1).replace(/\s+\S*$/, '')}...`;
    return d;
  })();

  return {
    short,
    long,
    titles,
    description,
    cat,
    mfg: isVarious ? 'Turbine' : mfg,
    part,
    focusKw: focusKw || long[0] || base,
  };
}

function cleanTag(s: string): string {
  return s.replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim();
}

function nsnTail(p: BlogProduct): string {
  if (!p.nsn) return '';
  const segs = p.nsn.split('-');
  return segs.slice(-2).join('-');
}

const uniq = (arr: string[]) => Array.from(new Set(arr.filter(Boolean)));

// ─── content outline ────────────────────────────────────────────────────────
export function buildOutline(model: BlogProduct, kw: Generated): OutlineSection[] {
  const { mfg, cat, part } = kw;
  const base = kw.short[0] || 'gas turbine parts';
  const link = `/products/${model.slug || model.id}`;

  return [
    {
      h2: `Identifying ${titleCase(base)}`,
      intro: `Use the equipment model, part number, and application details to identify the ${base} relevant to your requirement.`,
      bullets: [
        `Record the part number and equipment model`,
        `Check the applicable parts manual and assembly position`,
        `Include drawing or revision details when available`,
      ],
      internal: `/rfq|request a quote|Send your ${base} requirement for sourcing review.`,
    },
    {
      h2: `${titleCase(mfg)} Spare Parts - What to Check Before Buying`,
      intro: `Before ordering ${cat} spare parts, confirm the part number and configuration against the documentation for your equipment.`,
      bullets: [
        `Confirm the part number${part ? ` (such as ${part})` : ''} against your parts manual`,
        `Check model, stage, and assembly position`,
        `Ask which supporting documents are available for the specific part`,
      ],
      internal: `${link}|see the ${model.partNumber || 'part'}|Review the ${model.partNumber || 'part'} product listing.`,
    },
    {
      h2: `Cross-Referencing Gas Turbine Parts`,
      intro: `Use manufacturer references and equipment documentation to investigate possible part-number matches.`,
      bullets: [
        `Compare references with the applicable parts manual`,
        `Check any NSN, CAGE, or alternate number against an authoritative source`,
        `Confirm interchangeability before placing an order`,
      ],
      internal: `/categories|browse part categories|Browse component categories.`,
    },
    {
      h2: `Requesting ${titleCase(base)}`,
      intro: `Availability, pricing, and lead time depend on the specific part and are confirmed during quote review.`,
      bullets: [
        `Provide the required quantity and destination`,
        `Include the needed-by date if timing is important`,
        `Share any application or documentation requirements`,
      ],
      internal: `/rfq|request a quote|Submit your requirement for review.`,
    },
    {
      h2: `Documentation for ${titleCase(base)}`,
      intro: `Documentation requirements vary by part and application; ask about the documents available for the specific item.`,
      bullets: [
        `State required certificates or records in your request`,
        `Review the documents provided before accepting a part`,
        `Confirm any warranty terms with the quote`,
      ],
      internal: `/contact|contact our team|Ask about a part or sourcing requirement.`,
    },
  ];
}
