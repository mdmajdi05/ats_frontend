import Link from 'next/link';
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  ClipboardList,
  Cpu,
  Factory,
  Flame,
  Gauge,
  Hash,
  Mail,
  PackageSearch,
  Search,
  Wrench,
} from 'lucide-react';

type AboutCompanyArticleProps = {
  brandCount: number;
  totalParts: number;
  categoryCount: number;
  topBrands: string[];
  companyName?: string;
};

const OEM_BRANDS = [
  'GE',
  'Siemens Energy',
  'Alstom',
  'Ansaldo Energia',
  'Solar Turbines',
  'Rolls-Royce',
];

const INSTRUMENT_BRANDS = ['Bently Nevada', 'AMETEK', 'AI-Tek Instruments', 'Circor'];

const PRODUCT_GROUPS = [
  {
    icon: Flame,
    title: 'Hot-section & rotating parts',
    text: 'Blades, nozzles, combustion liners, transition pieces, and fuel components.',
    tags: ['GE Frame & LM', 'Siemens SGT', 'Alstom', 'Solar', 'Rolls-Royce'],
  },
  {
    icon: Cpu,
    title: 'Control & monitoring',
    text: 'Control modules and boards, vibration monitoring, speed sensors, and tachometer systems.',
    tags: ['Mark V / VI / VIe', 'Bently Nevada', 'Speed sensors'],
  },
  {
    icon: Gauge,
    title: 'Instruments & analyzer spares',
    text: 'Sensors, optics, lamps, sample-system parts, and electronics for process analyzers.',
    tags: ['Sensors', 'Optics & lamps', 'Sample systems'],
  },
  {
    icon: Wrench,
    title: 'Pumps, seals, valves & hardware',
    text: 'Pumps, valves, O-rings, filters, fittings, fasteners, and drive-train components.',
    tags: ['Pumps', 'Valves', 'Seals & filters', 'Fasteners'],
  },
];

const STEPS = [
  {
    icon: Search,
    title: 'Find the part',
    text: 'Browse by brand or category, or search by part number, NSN, or CAGE code.',
  },
  {
    icon: ClipboardList,
    title: 'Request a quote',
    text: 'Send the part number, quantity, and equipment details for what you need.',
  },
  {
    icon: BadgeCheck,
    title: 'Confirm by quote',
    text: 'Availability, fitment, pricing, and documentation are confirmed on the quote.',
  },
];

const RFQ_CHECKLIST = [
  'The part number and quantity you need',
  'The turbine or equipment model',
  'The stage or assembly position and drawing reference, when available',
  'Any documentation you require, such as certificates or traceability records',
];

function SectionHeading({
  id,
  eyebrow,
  title,
  subtitle,
  light = false,
  center = false,
}: {
  id: string;
  eyebrow: string;
  title: string;
  subtitle?: string;
  light?: boolean;
  center?: boolean;
}) {
  return (
    <div className={center ? 'mx-auto max-w-3xl text-center' : 'max-w-3xl'}>
      <p
        className={`inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.18em] ${
          light ? 'text-orange-light' : 'text-orange'
        }`}
      >
        <span className="h-px w-8 bg-current" aria-hidden="true" />
        {eyebrow}
      </p>
      <h2
        id={id}
        className={`mt-3 text-2xl font-bold leading-tight md:text-4xl ${
          light ? 'text-white' : 'text-navy'
        }`}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          className={`mt-3 text-sm leading-7 md:text-base ${
            light ? 'text-white/70' : 'text-text-muted'
          }`}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}

export default function AboutCompanyArticle({
  brandCount,
  totalParts,
  categoryCount,
  topBrands,
  companyName = 'AeroTurbineSpare',
}: AboutCompanyArticleProps) {
  const stats = [
    { value: totalParts.toLocaleString('en-US'), label: 'Part numbers' },
    { value: brandCount.toLocaleString('en-US'), label: 'Manufacturers' },
    { value: categoryCount.toLocaleString('en-US'), label: 'Categories' },
  ];

  return (
    <div>
      {/* ───────────── 1. ABOUT ───────────── */}
      <section className="bg-white" aria-labelledby="about-heading">
        <div className="mx-auto grid max-w-[1440px] items-center gap-10 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-[1.15fr_1fr] lg:gap-16 lg:px-10">
          <div>
            <SectionHeading
              id="about-heading"
              eyebrow={`About ${companyName}`}
              title="One place to source parts across many brands"
            />
            <div className="mt-5 max-w-2xl space-y-4 text-sm leading-7 text-text-muted md:text-base">
              <p>
                {companyName} is a parts sourcing site for gas turbines and the industrial
                equipment around them. Instead of one catalog for a single manufacturer, the site
                organizes{' '}
                <strong className="font-bold text-navy">
                  {totalParts.toLocaleString('en-US')} part numbers
                </strong>{' '}
                from <strong className="font-bold text-navy">{brandCount} manufacturers</strong>{' '}
                into {categoryCount} categories.
              </p>
              <p>
                That lets you start from whichever detail you have: the brand, the turbine
                platform, the type of component, or the part number itself.
              </p>
            </div>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/products"
                className="group inline-flex items-center gap-2 rounded-xl bg-orange px-5 py-3 text-sm font-bold text-white shadow-lg shadow-orange/20 transition hover:bg-brand-dark"
              >
                Browse all parts
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                href="/cross-reference"
                className="inline-flex items-center gap-2 rounded-xl border border-silver px-5 py-3 text-sm font-bold text-navy transition hover:border-orange/40 hover:text-orange"
              >
                Cross-reference a part
              </Link>
            </div>
          </div>

          {/* Stats panel */}
          <div className="relative overflow-hidden rounded-3xl bg-navy p-6 text-white shadow-2xl md:p-8">
            <div
              className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,.06)_1px,transparent_1px)] bg-[size:32px_32px]"
              aria-hidden="true"
            />
            <div
              className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-orange/30 blur-3xl"
              aria-hidden="true"
            />
            <div className="relative">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/60">
                The catalog at a glance
              </p>
              <dl className="mt-5 grid grid-cols-3 gap-3">
                {stats.map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm"
                  >
                    <dd className="text-2xl font-black tabular-nums md:text-3xl">{stat.value}</dd>
                    <dt className="mt-1 text-[11px] font-medium text-white/60">{stat.label}</dt>
                  </div>
                ))}
              </dl>
              <div className="mt-4 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-4">
                <Hash className="h-5 w-5 shrink-0 text-orange-light" />
                <p className="text-xs leading-relaxed text-white/75">
                  Search by part number, NSN, or CAGE code. Availability and pricing are
                  confirmed by quote.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ───────────── 2. BRANDS ───────────── */}
      <section className="bg-bg" aria-labelledby="brands-heading">
        <div className="mx-auto max-w-[1440px] px-4 py-14 sm:px-6 md:py-20 lg:px-10">
          <SectionHeading
            id="brands-heading"
            eyebrow="Brands"
            title="Working with different brands"
            subtitle="Every manufacturer has its own brand page listing the part numbers we can source for it, filterable by category, part type, and condition."
          />

          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            <div className="group rounded-3xl border border-silver bg-white p-6 transition hover:-translate-y-1 hover:border-orange/40 hover:shadow-xl md:p-8">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange/10 text-orange transition group-hover:bg-orange group-hover:text-white">
                <Factory className="h-6 w-6" />
              </span>
              <h3 className="mt-5 text-lg font-extrabold text-navy">Turbine OEMs</h3>
              <p className="mt-2 text-sm leading-7 text-text-muted">
                Engine and generator components from the manufacturers that build the turbines.
              </p>
              <ul className="mt-5 flex flex-wrap gap-2">
                {OEM_BRANDS.map((name) => (
                  <li
                    key={name}
                    className="rounded-full border border-silver bg-bg px-3 py-1.5 text-xs font-semibold text-navy"
                  >
                    {name}
                  </li>
                ))}
              </ul>
            </div>

            <div className="group rounded-3xl border border-silver bg-white p-6 transition hover:-translate-y-1 hover:border-orange/40 hover:shadow-xl md:p-8">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange/10 text-orange transition group-hover:bg-orange group-hover:text-white">
                <Gauge className="h-6 w-6" />
              </span>
              <h3 className="mt-5 text-lg font-extrabold text-navy">
                Instrument & component makers
              </h3>
              <p className="mt-2 text-sm leading-7 text-text-muted">
                Monitoring, sensing, pumping, and process equipment that sits around the turbine.
              </p>
              <ul className="mt-5 flex flex-wrap gap-2">
                {INSTRUMENT_BRANDS.map((name) => (
                  <li
                    key={name}
                    className="rounded-full border border-silver bg-bg px-3 py-1.5 text-xs font-semibold text-navy"
                  >
                    {name}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {topBrands.length > 0 && (
            <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl border border-dashed border-silver bg-white/60 px-5 py-4 text-sm text-text-muted">
              <span className="font-bold text-navy">Largest ranges:</span>
              {topBrands.map((name) => (
                <span key={name} className="font-medium">
                  {name}
                </span>
              ))}
              <Link
                href="/brands"
                className="ml-auto inline-flex items-center gap-1 font-bold text-orange hover:underline"
              >
                All brands <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}
          <p className="mt-4 text-sm leading-7 text-text-muted">
            Know the OEM part number but not the brand? Search the number directly, or use the{' '}
            <Link href="/cross-reference" className="font-semibold text-orange hover:underline">
              cross-reference tool
            </Link>{' '}
            to find equivalent parts across manufacturers.
          </p>
        </div>
      </section>

      {/* ───────────── 3. PRODUCTS ───────────── */}
      <section className="bg-white" aria-labelledby="products-heading">
        <div className="mx-auto max-w-[1440px] px-4 py-14 sm:px-6 md:py-20 lg:px-10">
          <SectionHeading
            id="products-heading"
            eyebrow="Products"
            title="Working with different products"
            subtitle="Each listing shows what is known about the part: part number, description, manufacturer, and category, plus NSN and CAGE code where they apply for government and defense buyers."
          />

          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PRODUCT_GROUPS.map((group) => {
              const Icon = group.icon;
              return (
                <li
                  key={group.title}
                  className="group flex flex-col rounded-3xl border border-silver bg-bg p-6 transition hover:-translate-y-1 hover:border-orange/40 hover:bg-white hover:shadow-xl"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-navy text-white transition group-hover:bg-orange">
                    <Icon className="h-6 w-6" />
                  </span>
                  <h3 className="mt-5 text-base font-extrabold leading-snug text-navy">
                    {group.title}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-text-muted">
                    {group.text}
                  </p>
                  <ul className="mt-4 flex flex-wrap gap-1.5">
                    {group.tags.map((tag) => (
                      <li
                        key={tag}
                        className="rounded-md bg-white px-2 py-1 text-[11px] font-semibold text-text-muted ring-1 ring-silver"
                      >
                        {tag}
                      </li>
                    ))}
                  </ul>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

     
      {/* ───────────── 4. HOW IT WORKS ───────────── */}
      <section
        className="relative overflow-hidden border-y border-silver bg-[#F8F9FC]"
        aria-labelledby="process-heading"
      >
        <div
          className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-orange/10 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-[1440px] px-4 py-14 sm:px-6 md:py-20 lg:px-10">
          {/* `light` prop removed: the heading now sits on a light background */}
          <SectionHeading
            id="process-heading"
            eyebrow="How it works"
            title="From part number to confirmed quote"
            subtitle={`${companyName} is quote-based. A listing shows the part is in our range; it does not promise stock or a price.`}
          />

          <div className="mt-12 grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:gap-14">
            <ol className="relative space-y-8">
              <span
                className="absolute bottom-6 left-6 top-6 w-px bg-gradient-to-b from-orange via-slate-300 to-transparent"
                aria-hidden="true"
              />
              {STEPS.map((step, index) => {
                const Icon = step.icon;
                return (
                  <li key={step.title} className="relative flex gap-5">
                    <span className="relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-orange text-white shadow-lg shadow-orange/30 ring-4 ring-[#F8F9FC]">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div className="flex-1 rounded-2xl border border-silver bg-white p-5 shadow-sm transition hover:border-orange/50 hover:shadow-md">
                      <p className="font-mono text-[11px] font-bold tracking-widest text-orange">
                        STEP {String(index + 1).padStart(2, '0')}
                      </p>
                      <h3 className="mt-1 text-lg font-bold text-navy">{step.title}</h3>
                      <p className="mt-1 max-w-md text-sm leading-relaxed text-text-muted">
                        {step.text}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>

            <div className="h-fit rounded-3xl border border-silver bg-white p-6 shadow-xl shadow-navy/5 md:p-8 lg:sticky lg:top-24">
              <h3 className="flex items-center gap-2 text-lg font-extrabold text-navy">
                <ClipboardList className="h-5 w-5 text-orange" />
                What to include in your quote request
              </h3>
              <ul className="mt-5 space-y-3">
                {RFQ_CHECKLIST.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm leading-relaxed text-text-muted">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-orange" />
                    {item}
                  </li>
                ))}
              </ul>
              <p className="mt-5 border-t border-silver pt-4 text-xs leading-relaxed text-text-muted">
                Availability, fitment, pricing, and documentation are confirmed on the quote
                before you commit to anything.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}