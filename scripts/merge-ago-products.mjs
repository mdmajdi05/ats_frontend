/**
 * Merge ATS's bundled catalogue with AGO Aviation's turbine spare catalogue.
 *
 * Run manually (not during `next build`):
 *   node scripts/merge-ago-products.mjs
 *
 * The generated `src/data/products/products.json` is committed, so production
 * builds never depend on the sibling `agoaviation-next` checkout.
 */
import fs from 'node:fs';
import path from 'node:path';

const ATS_ROOT = process.cwd();
const AGO_ROOT = process.env.AGO_ROOT || path.resolve(ATS_ROOT, '../agoaviation/agoaviation-next');

const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));

const atsPath = path.join(ATS_ROOT, 'src/data/products/products.json');
const agoProductsPath = path.join(AGO_ROOT, 'src/data/static/products/products.json');
const agoLegacyPath = path.join(AGO_ROOT, 'src/data/static/products/legacy-catalog.json');
const agoNavPath = path.join(AGO_ROOT, 'src/data/static/nav.json');

const atsProducts = readJson(atsPath);
const agoCurated = readJson(agoProductsPath);
const agoLegacy = readJson(agoLegacyPath);
const agoNav = readJson(agoNavPath);

/** Exact AGO slug rule: brand + part, NFKD folded, non-alphanumerics → `-`. */
function slugify(value) {
  return String(value || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function normalizePart(value) {
  return String(value || '').trim().replace(/\s+/g, ' ').toUpperCase();
}

const CATEGORY_BY_NAME = new Map();
for (const category of agoNav.categories || []) {
  CATEGORY_BY_NAME.set(String(category.name).trim().toLowerCase(), {
    slug: category.slug,
    name: category.name,
    short: category.short || category.name,
    description: category.description || '',
  });
}

const CATEGORY_FSG = {
  'turbine-parts': '28',
  'compressor-parts': '28',
  'valves-actuators': '29',
  'automation-controls': '66',
  instrumentation: '66',
  'electrical-motors': '61',
  'mechanical-transmission-bearings': '31',
  'seals-filters': '28',
  'piping-fittings': '28',
};

/** Compact copy of AGO's taxonomy — first keyword match wins. */
const TAXONOMY = {
  'turbine-parts': [
    ['gas-turbine-components', 'Gas Turbine Components', ['gas turbine component', 'gas turbine parts', 'industrial gas turbine', 'lm2500']],
    ['engine-assemblies', 'Engine Assemblies', ['engine assembly', 'cylinder assembly', 'assembly']],
    ['bearings', 'Bearings', ['bearing']],
    ['fasteners-hardware', 'Fasteners & Hardware', ['nut', 'bolt', 'screw', 'spark plug']],
  ],
  'compressor-parts': [
    ['air-compressors', 'Air Compressors', ['air compressor']],
    ['pumps', 'Pumps', ['pump']],
    ['compressor-components', 'Compressor Components', ['compressor', 'regulator', 'thermostat', 'casing', 'impeller']],
    ['repair-kits', 'Repair Kits', ['kit']],
  ],
  'valves-actuators': [
    ['control-valves', 'Control Valves', ['control valve', 'leslie control valve', 'throttle valve', 'needle valve']],
    ['ball-valves', 'Ball Valves', ['ball valve']],
    ['butterfly-valves', 'Butterfly Valves', ['butterfly valve']],
    ['solenoid-valves', 'Solenoid Valves', ['solenoid valve']],
    ['relief-valves', 'Relief & Safety Valves', ['relief valve', 'pressure relief', 'relief device']],
    ['positioners', 'Valve Positioners', ['positioner']],
    ['actuators', 'Actuators', ['actuator', 'air cylinder']],
    ['valve-parts-kits', 'Valve Parts & Kits', ['valve', 'kit', 'controller', 'segment', 'strainer']],
  ],
  'automation-controls': [
    ['plcs-controllers', 'PLCs & Controllers', ['plc', 'controller', 'compactlogix', 'micrologix', 'symphony', 'control module', 'rack']],
    ['io-modules', 'I/O Modules & Boards', ['module', 'input', 'output', 'io board', 'terminal board']],
    ['drives', 'Drives & VFDs', ['drive', 'vfd', 'powerflex', 'acs800', 'acs880']],
    ['power-supplies', 'Power Supplies', ['power supply', 'power board', 'npsm']],
    ['relays-protection', 'Relays & Protection', ['relay', 'protection', 'multilin', 'feeder', 'generator']],
    ['monitoring-systems', 'Monitoring Systems', ['monitor', '3500', '1900/65a', 'machinery', 'overspeed', 'mark v']],
    ['hmi-terminals', 'HMI & Terminals', ['panelview', 'terminal']],
    ['networking', 'Industrial Networking', ['switch', 'ionet']],
  ],
  instrumentation: [
    ['sensors-probes', 'Sensors & Probes', ['sensor', 'probe', 'proximitor', 'accelerometer', 'transducer']],
    ['transmitters', 'Transmitters', ['transmitter']],
    ['gauges-switches', 'Gauges & Switches', ['gauge', 'switch', 'microswitch']],
    ['flow-measurement', 'Flow Measurement', ['flowmeter', 'flow transmitter', 'panaflow']],
    ['analysers-detectors', 'Analysers & Detectors', ['analyser', 'analyzer', 'detector', 'gas detection', 'sensepoint', 'hygrometer', 'moisture']],
    ['flame-detection', 'Flame Detection', ['flame scanner', 'flame']],
    ['monitoring-systems', 'Monitoring Systems', ['monitor', 'vibration']],
  ],
  'electrical-motors': [
    ['motors', 'Motors', ['motor']],
    ['drives', 'Drives', ['drive', 'acs800', 'acs880']],
    ['circuit-breakers', 'Circuit Breakers', ['circuit breaker', 'mccb', 'breaker', 'ats']],
    ['contactors-starters', 'Contactors & Starters', ['starter', 'contact', 'contact kit']],
    ['transformers', 'Transformers', ['transformer', 'current ct']],
    ['batteries-ups', 'Batteries & UPS', ['battery', 'ups', 'charger']],
    ['power-supplies', 'Power Supplies', ['power supply', 'dc pow']],
    ['electrical-components', 'Electrical Components', ['capacitor', 'converter', 'electronic', 'fan', 'push button', 'panel meter', 'component', 'sub assembly']],
  ],
  'mechanical-transmission-bearings': [
    ['gearboxes', 'Gearboxes & Gear Units', ['gearbox', 'gear unit', 'reducer', 'gear motor']],
    ['bearings', 'Bearings', ['bearing']],
    ['couplings', 'Couplings', ['coupling']],
    ['shafts', 'Shafts & Hardware', ['shaft', 'stud', 'nut lock']],
    ['conveyors', 'Conveyors', ['belt conveyor']],
  ],
  'seals-filters': [
    ['filters-elements', 'Filters & Elements', ['filter', 'element']],
    ['seals-gaskets', 'Seals & Gaskets', ['seal', 'gasket', 'o-ring']],
    ['service-kits', 'Service Kits', ['service pack', 'kit']],
    ['fluids', 'Fluids & Lubricants', ['fluid', 'oil']],
  ],
  'piping-fittings': [
    ['fittings', 'Fittings & Adapters', ['union', 'connector', 'adapter', 'nipple', 'bushing', 'cap', 'bulkhead']],
    ['tees-connectors', 'Tees & Connectors', ['tee']],
    ['tubing', 'Tubing', ['tube']],
  ],
};

function classify(raw, categorySlug) {
  const haystack = `${raw.title || ''} ${raw.part || ''} ${raw.keywords || ''}`.toLowerCase();
  for (const [slug, name, keywords] of TAXONOMY[categorySlug] || []) {
    if (keywords.some((keyword) => haystack.includes(keyword))) return { slug, name };
  }
  return { slug: 'general', name: 'General Parts' };
}

const FSG_NAMES = {
  '16': 'Aerospace Components',
  '28': 'Turbines & Turbine Components',
  '29': 'Engine Accessories',
  '31': 'Bearings',
  '53': 'Hardware & Fasteners',
  '61': 'Electric Wire & Power',
  '66': 'Instruments & Sensors',
};

/**
 * Remove the boilerplate sentence added to AGO's legacy import so the source
 * catalogue wording is preserved without repeating one template 52k times.
 */
function cleanLegacyDescription(value, brand, part) {
  if (!value) return '';
  let text = String(value).replace(/\s+/g, ' ').trim();
  text = text
    .replace(/\s+spare part for [^.]{1,140}\.\s*Request a quote for availability, condition and lead time(?: from AGO Aviation)?\.?\s*$/i, '')
    .trim();

  const escape = (input) => input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const stub = new RegExp(`^Genuine\\s+${escape(brand)}\\s+${escape(part)}\\s*$`, 'i');
  text = text.replace(stub, '').trim();
  return text;
}

function clip(value, max) {
  const text = String(value || '').replace(/\s+/g, ' ').trim();
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).trimEnd()}…`;
}

const products = [];
const seenParts = new Set();
const seenSlugs = new Set();
const slugSuffixes = new Map();

function reserveSlug(brand, part) {
  const base = slugify(`${brand}-${part}`) || `part-${slugify(part) || 'unknown'}`;
  if (!seenSlugs.has(base)) {
    seenSlugs.add(base);
    return base;
  }
  const next = (slugSuffixes.get(base) || 0) + 1;
  slugSuffixes.set(base, next);
  const slug = `${base}-${next + 1}`;
  seenSlugs.add(slug);
  return slug;
}

let idCounter = 0;

// 1) Existing ATS catalogue — authoritative, keeps existing ids and links.
for (const source of atsProducts) {
  const partNumber = normalizePart(source.partNumber);
  if (seenParts.has(partNumber.toLowerCase())) continue;
  seenParts.add(partNumber.toLowerCase());

  const type = FSG_NAMES[source.fsg] || 'Gas Turbine Parts';
  const slug = reserveSlug(source.manufacturer, partNumber);
  products.push({
    ...source,
    partNumber,
    slug,
    categorySlug: source.category,
    typeSlug: slugify(type),
    type,
    displayTitle: source.shortDescription || source.description,
    aliases: [source.nsn, source.cage, source.id].filter(Boolean),
    keywords: (source.tags || []).join(' '),
    recordDescription: source.description,
    imageUrl: source.imageUrl || '',
  });
}

function addAgoProduct(raw, isLegacy) {
  const partNumber = normalizePart(raw.part);
  if (!partNumber || seenParts.has(partNumber.toLowerCase())) return;
  seenParts.add(partNumber.toLowerCase());

  const category =
    CATEGORY_BY_NAME.get(String(raw.category || '').trim().toLowerCase()) || {
      slug: slugify(raw.category || 'turbine-parts') || 'turbine-parts',
      name: raw.category || 'Turbine Parts',
      short: raw.category || 'Turbine Parts',
      description: '',
    };
  const classification = classify(raw, category.slug);
  const brand = String(raw.brand || 'Various').trim() || 'Various';
  const slug = reserveSlug(brand, partNumber);
  const cleanedDescription = isLegacy
    ? cleanLegacyDescription(raw.description, brand, partNumber)
    : String(raw.description || raw.title || '').replace(/\s+/g, ' ').trim();
  const description = cleanedDescription || String(raw.title || raw.name || partNumber).replace(/\s+/g, ' ').trim();
  const aliases = Array.from(
    new Set(
      [
        String(raw.url || '').replace(/\.html$/i, '').replace(/^\/+/, '').replace(/\/+/g, '-').toLowerCase(),
        String(raw.url || '').replace(/\.html$/i, '').toLowerCase(),
        partNumber.toLowerCase(),
        String(raw.name || '').trim().toLowerCase(),
      ].filter(Boolean),
    ),
  );

  idCounter += 1;
  // Imported rows are intentionally lean: the source catalogue has 52k records
  // with very long keyword strings, and bundling every empty ATS field would
  // make the JSON module ~50 MB. Optional fields are defaulted in the data
  // layer when a page actually needs them.
  products.push({
    id: `ago-${String(idCounter).padStart(6, '0')}`,
    partNumber,
    description: clip(description, 320),
    shortDescription: clip(raw.name || raw.title || partNumber, 120),
    fsg: CATEGORY_FSG[category.slug] || '28',
    category: category.slug,
    manufacturer: brand,
    slug,
    categorySlug: category.slug,
    typeSlug: classification.slug,
    type: classification.name,
    displayTitle: clip(String(raw.title || raw.name || partNumber).replace(/\s+/g, ' ').trim(), 180),
    aliases: aliases.slice(0, 2),
    keywords: clip(String(raw.keywords || '').replace(/\s+/g, ' ').trim(), 180),
    isLegacy,
    updatedAt: '2026-01-01T00:00:00.000Z',
  });
}

// 2) AGO curated catalogue, then 3) legacy parts — same precedence as AGO.
for (const raw of agoCurated) addAgoProduct(raw, false);
for (const raw of agoLegacy) addAgoProduct(raw, true);

fs.writeFileSync(atsPath, `${JSON.stringify(products)}\n`);

console.log(`Merged ${products.length} products (${atsProducts.length} ATS + ${agoCurated.length} curated AGO + ${agoLegacy.length} legacy AGO rows scanned).`);
console.log(`Unique slugs: ${seenSlugs.size}; unique part numbers: ${seenParts.size}.`);
