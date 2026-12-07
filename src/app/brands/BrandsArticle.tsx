import Link from 'next/link';

type BrandsArticleProps = {
  brandCount: number;
  totalParts: number;
  categoryCount: number;
  topBrands: string[];
};

const STEPS = [
  {
    n: '01',
    title: 'Find the part',
    text: 'Browse by brand or category, or search by part number, NSN, or CAGE code.',
  },
  {
    n: '02',
    title: 'Request a quote',
    text: 'Send the part number, quantity, and equipment details for the part you need.',
  },
  {
    n: '03',
    title: 'Confirm by quote',
    text: 'Availability, fitment, pricing, and documentation are confirmed on the quote.',
  },
];

const PRODUCT_GROUPS = [
  {
    title: 'Turbine hot-section and rotating parts',
    text: 'Blades, nozzles, combustion liners, transition pieces, and fuel components for GE Frame and LM series, Siemens SGT, Alstom, Ansaldo, Solar, and Rolls-Royce platforms.',
  },
  {
    title: 'Control and monitoring',
    text: 'Control modules and boards, Bently Nevada vibration monitoring, speed sensors, and tachometer systems.',
  },
  {
    title: 'Instruments and analyzer spares',
    text: 'Sensors, optics, lamps, sample-system parts, and electronics for process analyzers.',
  },
  {
    title: 'Pumps, seals, valves, and hardware',
    text: 'Pumps, valves, O-rings, filters, fittings, fasteners, and drive-train components for turbine auxiliaries.',
  },
];

export default function BrandsArticle({
  brandCount,
  totalParts,
  categoryCount,
  topBrands,
}: BrandsArticleProps) {
  return (
    <section className="mx-auto max-w-[1440px] px-4 pb-10 sm:px-6 lg:px-10">
      <article
        className="rounded-2xl border border-silver bg-white p-6 md:p-10"
        aria-labelledby="how-it-works-heading"
      >
        <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-orange">
          Guide
        </p>
        <h2
          id="how-it-works-heading"
          className="mt-2 max-w-3xl text-2xl font-bold leading-tight text-navy md:text-3xl"
        >
          How AeroTurbineSpare works with different brands and products
        </h2>

        <div className="mt-6 max-w-3xl space-y-4 text-sm leading-7 text-text-muted md:text-base">
          <p>
            AeroTurbineSpare is a parts sourcing site for gas turbines and the industrial
            equipment around them. Instead of one catalog for a single manufacturer, the site
            organizes {totalParts.toLocaleString('en-US')} part numbers from {brandCount}{' '}
            manufacturers into {categoryCount} categories. That lets you start from whichever
            detail you have: the brand, the turbine platform, the type of component, or the part
            number itself.
          </p>
        </div>

        {/* 3 steps */}
        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          {STEPS.map((step) => (
            <li key={step.n} className="rounded-xl border border-silver bg-bg p-5">
              <span className="font-mono text-xs font-bold tracking-widest text-orange">
                {step.n}
              </span>
              <h3 className="mt-2 text-base font-bold text-navy">{step.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-text-muted">{step.text}</p>
            </li>
          ))}
        </ol>

        <div className="mt-10 grid gap-10 lg:grid-cols-2">
          {/* Brands */}
          <div className="max-w-2xl space-y-4 text-sm leading-7 text-text-muted md:text-base">
            <h3 className="text-lg font-extrabold text-navy">Working with different brands</h3>
            <p>
              Every manufacturer has its own brand page listing the part numbers we can source for
              it
              {topBrands.length > 0 && (
                <>
                  , including {topBrands.slice(0, -1).join(', ')}
                  {topBrands.length > 1 ? ' and ' : ''}
                  {topBrands[topBrands.length - 1]}
                </>
              )}
              . Each brand page can be filtered by category, part type, and condition, so you can
              narrow a large range down to the component family you need.
            </p>
            <p>
              Brands fall into two broad groups. Turbine OEMs such as GE, Siemens Energy, Alstom,
              Ansaldo Energia, Solar Turbines, and Rolls-Royce cover engine and generator
              components. Instrument and component makers such as Bently Nevada, AMETEK,
              AI-Tek Instruments, and Circor cover monitoring, sensing, pumping, and process
              equipment that sits around the turbine. Both are searched the same way.
            </p>
            <p>
              If you know the OEM part number but not the brand, search the part number directly.
              The{' '}
              <Link href="/cross-reference" className="font-semibold text-orange hover:underline">
                cross-reference tool
              </Link>{' '}
              helps find equivalent parts across manufacturers.
            </p>
          </div>

          {/* Products */}
          <div className="max-w-2xl space-y-4 text-sm leading-7 text-text-muted md:text-base">
            <h3 className="text-lg font-extrabold text-navy">Working with different products</h3>
            <p>
              Different products carry different identifying details, so each listing shows what
              is known about the part: part number, description, manufacturer, and category, plus
              NSN and CAGE code where they apply for government and defense buyers.
            </p>
            <ul className="space-y-3">
              {PRODUCT_GROUPS.map((group) => (
                <li key={group.title} className="rounded-xl border border-silver/70 bg-bg p-4">
                  <p className="text-sm font-bold text-navy">{group.title}</p>
                  <p className="mt-1 text-[13px] leading-relaxed">{group.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Quote process */}
        <div className="mt-10 max-w-3xl space-y-4 text-sm leading-7 text-text-muted md:text-base">
          <h3 className="text-lg font-extrabold text-navy">How quoting works</h3>
          <p>
            AeroTurbineSpare is quote-based. A listing tells you the part exists in our range; it
            does not promise stock or a price. To get an answer, request a quote and include:
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>The part number and quantity you need</li>
            <li>The turbine or equipment model</li>
            <li>The stage or assembly position and drawing reference, when available</li>
            <li>Any documentation you require, such as certificates or traceability records</li>
          </ul>
          <p>
            Availability, fitment, pricing, and documentation are then confirmed on the quote
            before you commit to anything.
          </p>
        </div>

        {/* Other ways to use the site */}
        <div className="mt-10 max-w-3xl space-y-4 text-sm leading-7 text-text-muted md:text-base">
          <h3 className="text-lg font-extrabold text-navy">Rare parts and surplus inventory</h3>
          <p>
            For hard-to-find items, see{' '}
            <Link href="/rare-parts" className="font-semibold text-orange hover:underline">
              Rare Parts
            </Link>
            . If you hold surplus turbine inventory, you can{' '}
            <Link href="/inventory" className="font-semibold text-orange hover:underline">
              submit a list for review
            </Link>
            .
          </p>
          <p className="text-xs leading-relaxed text-text-muted/80">
            Manufacturer names and part numbers are used for identification and cross-reference
            only. All trademarks belong to their respective owners.
          </p>
        </div>

        {/* CTAs */}
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/products"
            className="inline-flex items-center gap-2 rounded-xl bg-orange px-5 py-3 text-sm font-bold text-white transition hover:bg-brand-dark"
          >
            Browse all parts →
          </Link>
          <a
            href="mailto:sales@aeroturbinespare.com?subject=Gas%20Turbine%20Parts%20Quote%20Request"
            className="inline-flex items-center gap-2 rounded-xl border border-silver px-5 py-3 text-sm font-bold text-navy transition hover:border-orange/40 hover:text-orange"
            target='_blank'
          >
            Request a quote
          </a>
        </div>
      </article>
    </section>
  );
}