import type { Metadata } from 'next';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import RelatedPages from '@/components/seo/RelatedPages';
import {
  CheckCircle2, Search, FlaskConical, FileText,
  Package, AlertTriangle, Award, Shield,
} from 'lucide-react';
import { BreadcrumbJsonLd, QualityPageJsonLd } from '@/components/seo/JsonLd';
import { seoMeta } from '@/lib/seo';

export const metadata: Metadata = seoMeta({
  title: 'Part Fitment & Documentation',
  description:
    'Learn what part, equipment, and documentation details to confirm when sourcing gas turbine components.',
  path: '/quality',
  keywords: [
    'gas turbine parts documentation', 'turbine part fitment',
    'aerospace parts sourcing requirements', 'gas turbine part number lookup',
  ],
  ogDescription: 'A practical checklist for confirming turbine part references, fitment, availability, and documentation.',
  twitterDescription: 'Review the details to provide when sourcing gas turbine components.',
});

// ─── Data ────────────────────────────────────────────────────────────────────

const COMMITMENTS = [
  {
    icon: Search,
    title: 'Part Identification',
    description:
      'Provide identifying information so a requested component can be reviewed.',
    details: [
      'Part number and manufacturer reference',
      'Turbine model and assembly position',
      'NSN or CAGE reference when applicable',
      'Drawing or revision information when available',
    ],
  },
  {
    icon: Award,
    title: 'Equipment Fitment',
    description:
      'Confirm compatibility against the equipment documentation and configuration for your application.',
    details: [
      'Check the applicable parts manual',
      'Confirm stage and assembly position',
      'Review alternate references carefully',
      'Confirm interchangeability before ordering',
    ],
  },
  {
    icon: FlaskConical,
    title: 'Availability and Lead Time',
    description:
      'Availability, pricing, and lead time depend on the specific part and are confirmed during quote review.',
    details: [
      'Include required quantity',
      'Provide the destination',
      'Share a needed-by date',
      'Request current quote details',
    ],
  },
  {
    icon: Shield,
    title: 'Documentation Requirements',
    description:
      'Documentation varies by part and sourcing option. State the records required for your application and confirm what is available.',
    details: [
      'List required certificates or records',
      'Ask about source and traceability documents',
      'Review supporting records before acceptance',
      'Confirm warranty terms with the quote',
    ],
  },
];

const TIMELINE_STEPS = [
  {
    icon: CheckCircle2,
    title: 'Identify the Part',
    description:
      'Provide the part number, manufacturer reference, and equipment model where available.',
  },
  {
    icon: Package,
    title: 'Describe the Application',
    description:
      'Include the stage, assembly position, drawing revision, and quantity needed.',
  },
  {
    icon: FlaskConical,
    title: 'Request Quote Details',
    description:
      'Ask for current availability, pricing, lead time, and shipping options for the requirement.',
  },
  {
    icon: FileText,
    title: 'Confirm Documentation',
    description:
      'State any required certificates or records and confirm what is available for the specific part.',
  },
  {
    icon: Package,
    title: 'Review Before Ordering',
    description:
      'Verify fitment, availability, price, shipping details, and supporting documents before placing an order.',
  },
];

const REQUEST_CHECKLIST = [
  {
    name: 'Part details',
    subtitle: 'For quote review',
    items: ['Part number', 'Turbine model', 'Quantity and destination'],
    color: 'bg-blue-50 border-blue-300',
    badge: 'text-blue-700',
  },
  {
    name: 'Order requirements',
    subtitle: 'Confirm before purchase',
    items: ['Fitment and configuration', 'Availability and lead time', 'Required supporting documents'],
    color: 'bg-purple-50 border-purple-300',
    badge: 'text-purple-700',
  },
];

// ─── Page ────────────────────────────────────────────────────────────────────

export default function QualityPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <QualityPageJsonLd />
      <BreadcrumbJsonLd items={[
        { name: 'Home', url: '/' },
        { name: 'Quality Assurance', url: '/quality' },
      ]} />

      <main className="flex-1">
        {/* ── Hero ──────────────────────────────────────────────────────── */}
        <section className="bg-navy text-white py-20 px-4">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 text-orange text-sm font-semibold uppercase tracking-wider mb-4">
              <span className="w-6 h-px bg-orange" />
              Quality Assurance
              <span className="w-6 h-px bg-orange" />
            </div>
            <h1 className="text-4xl sm:text-5xl font-black mb-4 leading-tight">
              Quality Is Our Foundation
            </h1>
            <p className="text-silver/80 text-xl max-w-2xl mx-auto leading-relaxed">
              Review part references, equipment fitment, availability, and
              documentation requirements before placing an order.
            </p>
            <div className="flex flex-wrap justify-center gap-4 mt-8">
              {['Part identification', 'Equipment fitment', 'Availability by quote', 'Documentation requests'].map(
                (badge) => (
                  <span
                    key={badge}
                    className="px-4 py-1.5 rounded-full bg-white/10 border border-white/20 text-sm font-semibold text-white"
                  >
                    {badge}
                  </span>
                ),
              )}
            </div>
          </div>
        </section>

        {/* ── Commitments ───────────────────────────────────────────────── */}
        <section className="bg-bg py-16 px-4">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <div className="inline-flex items-center gap-2 text-orange text-sm font-semibold uppercase tracking-wider mb-3">
                <span className="w-6 h-px bg-orange" />
                Our Commitments
              </div>
              <h2 className="text-3xl font-black text-text">
                Quality at Every Step
              </h2>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {COMMITMENTS.map((c) => {
                const Icon = c.icon;
                return (
                  <div
                    key={c.title}
                    className="bg-white border border-silver rounded-2xl p-6 sm:p-8 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start gap-4 mb-4">
                      <div className="w-12 h-12 rounded-xl bg-orange/10 flex items-center justify-center flex-shrink-0">
                        <Icon className="w-6 h-6 text-orange" />
                      </div>
                      <h3 className="text-lg font-bold text-text leading-snug">
                        {c.title}
                      </h3>
                    </div>
                    <p className="text-text-muted text-sm leading-relaxed mb-4">
                      {c.description}
                    </p>
                    <ul className="space-y-1.5">
                      {c.details.map((d) => (
                        <li
                          key={d}
                          className="flex items-center gap-2 text-sm text-text"
                        >
                          <CheckCircle2 className="w-4 h-4 text-success flex-shrink-0" />
                          {d}
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ── Process Timeline ──────────────────────────────────────────── */}
        <section className="bg-navy text-white py-16 px-4">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <div className="inline-flex items-center gap-2 text-orange text-sm font-semibold uppercase tracking-wider mb-3">
                <span className="w-6 h-px bg-orange" />
                Our Process
              </div>
              <h2 className="text-3xl font-black">
                From Supplier to Your Hangar
              </h2>
              <p className="text-silver/70 mt-2">
                Every part passes through five rigorous checkpoints before
                shipment.
              </p>
            </div>

            <div className="relative">
              {/* Vertical line */}
              <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-white/15 hidden sm:block" />

              <div className="space-y-8">
                {TIMELINE_STEPS.map((step, idx) => {
                  const Icon = step.icon;
                  return (
                    <div key={step.title} className="flex gap-6 relative">
                      {/* Step circle */}
                      <div className="flex-shrink-0 w-12 h-12 rounded-full bg-orange flex items-center justify-center z-10">
                        <Icon className="w-5 h-5 text-white" />
                      </div>
                      <div className="flex-1 pb-2">
                        <div className="flex items-center gap-3 mb-1">
                          <span className="text-orange text-xs font-bold uppercase tracking-widest">
                            Step {idx + 1}
                          </span>
                        </div>
                        <h3 className="text-lg font-bold text-white mb-2">
                          {step.title}
                        </h3>
                        <p className="text-silver/75 text-sm leading-relaxed">
                          {step.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* ── Request checklist ─────────────────────────────────────────── */}
        <section className="bg-white py-16 px-4">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-12">
              <div className="inline-flex items-center gap-2 text-orange text-sm font-semibold uppercase tracking-wider mb-3">
                <span className="w-6 h-px bg-orange" />
                Request preparation
              </div>
              <h2 className="text-3xl font-black text-text">
                What to Confirm
              </h2>
              <p className="text-text-muted mt-2 max-w-xl mx-auto">
                Use these details to evaluate whether a specific component matches
                your equipment and purchasing requirements.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {REQUEST_CHECKLIST.map((checklist) => (
                <div
                  key={checklist.name}
                  className={`rounded-2xl border-2 p-6 sm:p-8 ${checklist.color}`}
                >
                  <div className={`text-3xl font-black mb-1 ${checklist.badge}`}>
                    {checklist.name}
                  </div>
                  <div
                    className={`text-sm font-semibold uppercase tracking-wider mb-4 ${checklist.badge} opacity-70`}
                  >
                    {checklist.subtitle}
                  </div>
                  <ul className="space-y-3 text-sm text-text-muted">
                    {checklist.items.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-success flex-shrink-0 mt-0.5" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Anti-counterfeit ──────────────────────────────────────────── */}
        <section className="bg-bg py-16 px-4 border-t border-silver">
          <div className="max-w-4xl mx-auto">
            <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-6 sm:p-8">
              <div className="flex items-start gap-4 mb-4">
                <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center flex-shrink-0">
                  <AlertTriangle className="w-6 h-6 text-red-600" />
                </div>
                <div>
                  <h2 className="text-xl font-black text-red-800 mb-1">
                    Part Verification
                  </h2>
                  <p className="text-red-700 text-sm">
                    Confirm the source and supporting records for the specific part before purchase.
                  </p>
                </div>
              </div>

              <div className="space-y-4 text-sm text-red-800 leading-relaxed">
                <p>
                  Review part markings, the part number, and any accompanying
                  documentation. Ask the supplier to clarify the source and records
                  available for the specific item.
                </p>
                <p>
                  Confirm that the records match the equipment and purchasing
                  requirements. A product listing or part number alone does not
                  establish authenticity, interchangeability, or airworthiness.
                </p>
                <p>
                  State any inspection, certification, or traceability requirements
                  in the RFQ and confirm what supporting documentation is available
                  before placing an order.
                </p>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                {['Part number', 'Equipment model', 'Supporting documentation'].map(
                  (badge) => (
                    <span
                      key={badge}
                      className="px-3 py-1 rounded-full bg-red-100 text-red-700 text-xs font-semibold border border-red-200"
                    >
                      {badge}
                    </span>
                  ),
                )}
              </div>
            </div>
          </div>
        </section>
        {/* ── Explore internal links ────────────────────────────────────── */}
        <RelatedPages
          title="Part Sourcing Resources"
          links={[
            { href: '/products', label: 'Browse Parts', description: 'Browse components by platform, category, or part number.' },
            { href: 'https://mail.google.com/mail/?view=cm&fs=1&to=sales@aeroturbinespare.com', label: 'Request a Quote', description: 'Submit part and equipment details for quote review.' },
            { href: '/cross-reference', label: 'Cross-Reference Lookup', description: 'Explore cross-reference information for turbine part numbers.' },
            { href: '/about', label: 'About Us', description: 'Learn about AeroTurbineSpare and its parts sourcing focus.' },
            { href: '/contact', label: 'Contact Us', description: 'Ask about part details, fitment, or documentation requirements.' },
          ]}
        />
      </main>

      <Footer />
    </div>
  );
}
