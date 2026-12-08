import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Search, ShieldCheck, Wrench } from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import WhatsAppInquiryLink from '@/components/catalog/WhatsAppInquiryLink';
import Breadcrumb from '@/components/ui/Breadcrumb';
import { BreadcrumbJsonLd } from '@/components/seo/JsonLd';
import { SchemaInjector } from '@/components/seo/SchemaInjector';
import { OG_IMAGE, SITE_NAME, SITE_URL } from '@/lib/constants';

export const metadata: Metadata = {
  title: 'Hard-to-Source Gas Turbine Parts | AeroTurbineSpare',
  description:
    'Request sourcing help for legacy and hard-to-find gas turbine parts. Search by OEM, turbine model, part number, NSN, or CAGE; confirm availability and pricing by quote.',
  keywords: [
    'hard-to-source gas turbine parts',
    'legacy gas turbine spares',
    'obsolete turbine parts sourcing',
    'industrial gas turbine replacement parts',
    'GE Frame 6B parts',
    'GE LM2500 spares',
    'Siemens SGT800 parts',
    'Rolls-Royce RB211 turbine parts',
    'Solar Turbines spare parts',
  ],
  alternates: { canonical: `${SITE_URL}/rare-parts` },
  openGraph: {
    title: 'Hard-to-Source Gas Turbine Parts | AeroTurbineSpare',
    description:
      'Search legacy turbine platforms and request a sourcing review for parts not shown in the product range. Availability and pricing are confirmed by quote.',
    url: `${SITE_URL}/rare-parts`,
    siteName: SITE_NAME,
    type: 'website',
    images: [{ url: OG_IMAGE, width: 1200, height: 630 }],
  },
  robots: { index: true, follow: true },
};

const platforms = [
  {
    manufacturer: 'GE and GE Vernova platforms',
    models: [
      { name: 'Frame 6B / MS6001B', href: '/ge-frame-6b-parts' },
      { name: 'Frame 7FA', href: '/ge-frame-7fa-parts' },
      { name: 'Frame 9E', href: '/ge-frame-9e-parts' },
      { name: 'MS6001', href: '/ms6001-parts' },
      { name: 'MS7001', href: '/ms7001-parts' },
      { name: 'LM2500', href: '/ge-lm2500-parts' },
      { name: 'LM6000', href: '/ge-lm6000-parts' },
    ],
  },
  {
    manufacturer: 'Other turbine platforms',
    models: [
      { name: 'Siemens SGT800', href: '/siemens-sgt800-parts' },
      { name: 'Rolls-Royce RB211', href: '/rolls-royce-rb211-parts' },
      { name: 'Solar Turbines', href: '/solar-turbines-parts' },
    ],
  },
];

const componentFamilies = [
  { name: 'Turbine blades and buckets', href: '/parts/turbine-blades' },
  { name: 'Fuel nozzles', href: '/parts/fuel-nozzles' },
  { name: 'Combustion liners', href: '/parts/combustion-liners' },
  { name: 'Transition pieces', href: '/parts/transition-pieces' },
  { name: 'Turbine shrouds', href: '/parts/turbine-shrouds' },
  { name: 'Turbine discs', href: '/parts/turbine-discs' },
];

const sourcingFaqs = [
  {
    question: 'Does a missing product result mean the part is unavailable?',
    answer:
      'No. It means there is no matching record in the online product range. Submit the part number and turbine details for a sourcing review; a request is not a guarantee of availability.',
  },
  {
    question: 'How do I confirm price and current availability?',
    answer:
      'AeroTurbineSpare provides product pricing by quote. The team must confirm current availability, lead time, and documentation for the exact part requested.',
  },
  {
    question: 'What details should I include in a hard-to-source parts request?',
    answer:
      'Include the part number and alternate references, manufacturer, turbine model, serial or build details when available, quantity, and any documentation requirements.',
  },
  {
    question: 'Does a model-family match confirm that a part will fit?',
    answer:
      'No. A model-family match alone does not confirm compatibility. Provide exact part and build information so the team can review the requested configuration.',
  },
];

export default function RarePartsPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SchemaInjector
        pageKey="rare-parts"
        staticSchemas={[{
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: sourcingFaqs.map(({ question, answer }) => ({
            '@type': 'Question',
            name: question,
            acceptedAnswer: { '@type': 'Answer', text: answer },
          })),
        }]}
      />
      <BreadcrumbJsonLd items={[
        { name: 'Home', url: '/' },
        { name: 'Hard-to-Source Parts', url: '/rare-parts' },
      ]} />
      <Header />

      <main id="main-content" className="flex-1 bg-bg">
        <section className="bg-gradient-to-br from-navy via-[#0B1A33] to-[#0D2247] py-16">
          <div className="mx-auto max-w-7xl px-4 2xl:px-[40px]">
            <Breadcrumb
              items={[{ label: 'Home', href: '/' }, { label: 'Hard-to-Source Parts' }]}
              className="mb-6 [&_a]:text-silver/60 [&_a:hover]:text-orange [&_.text-text]:text-silver/90"
            />
            <div className="max-w-3xl">
              <p className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] text-orange 2xl:text-base">
                Legacy turbine sourcing
              </p>
              <h1 className="mb-5 text-4xl font-black tracking-tight text-white sm:text-5xl 2xl:text-6xl">
                Looking for a hard-to-source gas turbine part?
              </h1>
              <p className="mb-8 max-w-2xl text-base leading-7 text-silver/80 2xl:text-lg">
                Search by OEM, turbine model, part number, NSN, or CAGE code. If an item
                is not listed, send the details to our team for a sourcing review.
                Unlisted parts are not represented as available inventory.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/products"
                  className="inline-flex items-center gap-2 rounded-lg bg-orange px-5 py-3 font-semibold text-white transition-colors hover:bg-orange-dark"
                >
                  <Search className="h-4 w-4" />
                  Search the product range
                </Link>
                <WhatsAppInquiryLink
                  className="inline-flex items-center gap-2 rounded-lg border border-white/30 px-5 py-3 font-semibold text-white transition-colors hover:bg-white/10"
                  label="Request sourcing help"
                />
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto grid max-w-7xl gap-10 px-4 py-12 lg:grid-cols-[minmax(0,2fr)_minmax(260px,1fr)] 2xl:px-[40px]">
          <div>
            <div className="mb-8">
              <h2 className="mb-3 text-2xl font-bold text-text 2xl:text-3xl">Browse by manufacturer and platform</h2>
              <p className="max-w-3xl leading-7 text-text-muted">
                Start with the turbine family, then include the exact part number,
                applicable build or serial details, and required quantity in your
                request. Platform links are navigation aids; they do not guarantee
                stock, fit, or OEM authorization.
              </p>
            </div>

            <div className="space-y-5">
              {platforms.map((group) => (
                <section key={group.manufacturer} className="rounded-xl border border-silver bg-white p-5">
                  <h3 className="mb-4 text-lg font-semibold text-navy 2xl:text-xl">{group.manufacturer}</h3>
                  <ul className="grid gap-2 sm:grid-cols-2">
                    {group.models.map((model) => (
                      <li key={model.href}>
                        <Link
                          href={model.href}
                          className="flex items-center justify-between gap-3 rounded-lg bg-bg px-4 py-3 text-sm font-medium text-text transition-colors hover:bg-orange/10 hover:text-orange 2xl:text-base"
                        >
                          {model.name}
                          <ArrowRight className="h-4 w-4 shrink-0" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>

            <section className="mt-10">
              <h2 className="mb-3 text-2xl font-bold text-text 2xl:text-3xl">Browse by component family</h2>
              <p className="mb-5 max-w-3xl leading-7 text-text-muted">
                These categories help narrow a search for hot-gas-path, combustion,
                and rotating hardware. Confirm the exact configuration against your
                engine model and part documentation before ordering.
              </p>
              <ul className="grid gap-3 sm:grid-cols-2">
                {componentFamilies.map((component) => (
                  <li key={component.href}>
                    <Link
                      href={component.href}
                      className="flex items-center gap-3 rounded-xl border border-silver bg-white p-4 font-medium text-text transition-colors hover:border-orange/40 hover:text-orange"
                    >
                      <Wrench className="h-4 w-4 text-orange" />
                      {component.name}
                      <ArrowRight className="ml-auto h-4 w-4" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <aside className="h-fit rounded-xl border border-silver bg-white p-6">
            <ShieldCheck className="mb-4 h-8 w-8 text-orange" />
            <h2 className="mb-3 text-xl font-bold text-navy 2xl:text-2xl">What happens next?</h2>
            <ol className="space-y-3 text-sm leading-6 text-text-muted 2xl:text-base">
              <li><strong className="text-text">1. Share identifying details.</strong> Include the part number, model, serial/build details if available, quantity, and documentation requirements.</li>
              <li><strong className="text-text">2. We review the request.</strong> Our team checks whether a sourcing option can be identified.</li>
              <li><strong className="text-text">3. Get a quote.</strong> Price, availability, lead time, and documentation are confirmed directly with you.</li>
            </ol>
            <p className="mt-5 border-t border-silver pt-4 text-xs leading-5 text-text-muted 2xl:text-sm">
              No product prices are published on this site. A product match is not a
              confirmation of stock or compatibility.
            </p>
            <div className="mt-5 flex flex-col gap-3">
              <Link href="https://mail.google.com/mail/?view=cm&fs=1&to=sales@aeroturbinespare.com" target='_blank' className="text-sm font-semibold text-orange hover:underline 2xl:text-base">
                Submit a formal RFQ
              </Link>
              <WhatsAppInquiryLink
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#25D366] px-4 py-3 text-sm font-semibold text-white hover:bg-[#1fb95a] 2xl:text-base"
              />
            </div>
          </aside>
        </section>

        <section className="border-t border-silver bg-white">
          <div className="mx-auto max-w-7xl px-4 py-12 2xl:px-[40px]">
            <h2 className="mb-6 text-2xl font-bold text-text 2xl:text-3xl">Hard-to-source parts: common questions</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {sourcingFaqs.map(({ question, answer }) => (
                <article key={question} className="rounded-xl border border-silver bg-bg p-5">
                  <h3 className="mb-2 font-semibold text-navy">{question}</h3>
                  <p className="text-sm leading-6 text-text-muted 2xl:text-base">{answer}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
