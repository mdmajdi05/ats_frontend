import type { Metadata } from 'next';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { Zap, Truck, ClipboardCheck, ArrowRight, Search } from 'lucide-react';
import { BreadcrumbJsonLd } from '@/components/seo/JsonLd';
import { SchemaInjector } from '@/components/seo/SchemaInjector';
import RelatedPages from '@/components/seo/RelatedPages';
import { buildHreflang } from '@/lib/seo';
import { SITE_URL, SITE_NAME, OG_IMAGE } from '@/lib/constants';
import { withCountryMetadata } from '@/lib/country-seo';

const baseMetadata: Metadata = {
  title: 'Gas Turbine Combustion Liners by OEM and Model',
  description: 'Browse gas turbine combustion liners by OEM and turbine platform. Include the model, combustor configuration, part number, and drawing reference in a sourcing request.',
  keywords: [
    'gas turbine combustion liners', 'GE combustion liner', 'Siemens SGT combustion liner',
    'Rolls-Royce combustion liner', 'Solar Turbines combustion liner',
    'GE Frame 6B combustion liner', 'GE Frame 7FA combustion liner',
    'LM2500 combustion liner', 'LM6000 combustion liner',
    'frame 6b combustion liner', 'frame 6b liner cap assembly',
    'frame 7fa combustion liner', '6B DLN combustion liner',
    'MS6001 combustor liner', 'frame 9e combustion liner',
    'LM2500 combustor liner', 'combustion liner design',
  ],
  alternates: {
    canonical: `${SITE_URL}/parts/combustion-liners`,
    languages: buildHreflang('/parts/combustion-liners'),
  },
  openGraph: {
    title: 'Gas Turbine Combustion Liners by OEM and Model',
    description: 'Browse gas turbine combustion liners by OEM and turbine platform.',
    url: `${SITE_URL}/parts/combustion-liners`,
    siteName: SITE_NAME,
    type: 'website',
    locale: 'en_US',
    images: [{ url: OG_IMAGE, width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Gas Turbine Combustion Liners by OEM and Model',
    description: 'Browse combustion liners by OEM, turbine platform, and combustor configuration.',
    images: [OG_IMAGE],
  },
  robots: { index: true, follow: true },
};
export const generateMetadata = withCountryMetadata(
  baseMetadata,
  '/parts/combustion-liners',
);


const FRAMES = [
  {
    oem: 'GE Gas Turbines',
    models: [
      { frame: 'GE Frame 6B', models: 'MS6001B' },
      { frame: 'GE Frame 7E', models: 'MS7001E' },
      { frame: 'GE Frame 7EA', models: 'MS7001EA' },
      { frame: 'GE Frame 7FA', models: 'MS7001FA' },
      { frame: 'GE Frame 9E', models: 'MS9001E' },
      { frame: 'GE Frame 9FA', models: 'MS9001FA' },
      { frame: 'GE LM2500', models: 'LM2500 / LM2500+ / LM2500+G4' },
      { frame: 'GE LM6000', models: 'LM6000 / LM6000-PC / LM6000-PF' },
    ],
  },
  {
    oem: 'Siemens Gas Turbines',
    models: [
      { frame: 'Siemens SGT-100', models: 'SGT-100' },
      { frame: 'Siemens SGT-200', models: 'SGT-200' },
      { frame: 'Siemens SGT-300', models: 'SGT-300' },
      { frame: 'Siemens SGT-400', models: 'SGT-400' },
      { frame: 'Siemens SGT-500', models: 'SGT-500' },
      { frame: 'Siemens SGT-600', models: 'SGT-600' },
      { frame: 'Siemens SGT-700', models: 'SGT-700' },
      { frame: 'Siemens SGT-800', models: 'SGT-800' },
    ],
  },
  {
    oem: 'Rolls-Royce',
    models: [
      { frame: 'Rolls-Royce Avon', models: 'Avon' },
      { frame: 'Rolls-Royce RB211', models: 'RB211' },
    ],
  },
  {
    oem: 'Solar Turbines',
    models: [
      { frame: 'Solar Saturn', models: 'Saturn' },
      { frame: 'Solar Centaur', models: 'Centaur' },
      { frame: 'Solar Mercury', models: 'Mercury' },
      { frame: 'Solar Taurus', models: 'Taurus' },
      { frame: 'Solar Mars', models: 'Mars' },
      { frame: 'Solar Titan', models: 'Titan' },
    ],
  },
];

const WHY_US = [
  {
    icon: ClipboardCheck,
    title: 'Part identification',
    description: 'Match a liner using the turbine model, combustor configuration, part number, and drawing revision.',
  },
  {
    icon: Search,
    title: 'Platform cross-reference',
    description: 'Browse the listed OEMs and turbine frames, then include the exact combustor configuration in your request.',
  },
  {
    icon: Zap,
    title: 'Sourcing request',
    description: 'Send the identifying details for the liner so the request can be reviewed against the intended turbine application.',
  },
  {
    icon: Truck,
    title: 'Technical details',
    description: 'Include combustor type, model, and drawing or part references when available.',
  },
];

export default async function CombustionLinersPage({ params }: { params: Promise<{ country: string }> }) {
  const { country } = await params
  const prefix = country ? `/${country}` : ''
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <BreadcrumbJsonLd items={[
        { name: 'Home', url: prefix || '/' },
        { name: 'Parts', url: `${prefix || ''}/parts` },
        { name: 'Combustion Liners', url: `${prefix || ''}/parts/combustion-liners` },
      ]} />
      <SchemaInjector pageKey="combustion-liners" />

      <main id="main-content" className="flex-1">
        <section className="bg-navy text-white py-20 px-4">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 text-orange text-sm font-semibold uppercase tracking-wider mb-4">
              <span className="w-6 h-px bg-orange" />
              Combustion Hardware
              <span className="w-6 h-px bg-orange" />
            </div>
            <h1 className="text-4xl sm:text-5xl font-black mb-4 leading-tight">
              Combustion Liners for All Major Turbine Frames
            </h1>
            <p className="text-silver/80 text-xl max-w-3xl mx-auto leading-relaxed">
              Explore gas turbine combustion liners by OEM, turbine platform, and
              combustor configuration. Use the frame list below to narrow the application.
            </p>
          </div>
        </section>

        <section className="bg-white py-16 px-4">
          <div className="max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 text-orange text-sm font-semibold uppercase tracking-wider mb-4">
              <span className="w-6 h-px bg-orange" />
              Overview
            </div>
            <h2 className="text-3xl font-black text-text mb-6">What Is a Combustion Liner?</h2>
            <div className="space-y-4 text-text-muted leading-relaxed">
              <p>
                A combustion liner is the inner cylindrical shell of a gas turbine combustor where
                fuel and compressed air mix and ignite. Also referred to as a flame tube or combustor
                basket, it is one of the most thermally stressed components in the entire turbine. It
                    must withstand sustained flame temperatures exceeding 1,500&deg;C while directing
                the hot combustion gas evenly into the turbine section.
              </p>
              <p>
                Because combustion liners operate in the extreme environment of the hot gas path,
                they are subject to thermal fatigue, oxidation, creep, and cracking over time.
                Regular inspection and timely replacement are critical to maintaining turbine
                efficiency, emissions compliance, and operational safety. Whether you need a
                replacement, confirm the combustor configuration, turbine build level, and
                applicable part references against the technical documentation.
              </p>
            </div>
          </div>
        </section>

        <section className="bg-bg py-16 px-4 border-y border-silver">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-10">
              <div className="inline-flex items-center gap-2 text-orange text-sm font-semibold uppercase tracking-wider mb-3">
                <span className="w-6 h-px bg-orange" />
                Turbine Frames
              </div>
              <h2 className="text-3xl font-black text-text">Combustion Liners by Frame</h2>
              <p className="text-text-muted mt-2 max-w-2xl mx-auto">
                Review the listed frames and models. Exact fit depends on the turbine build,
                combustor configuration, and part-number revision.
              </p>
            </div>
            <div className="space-y-8">
              {FRAMES.map((group) => (
                <div key={group.oem} className="bg-white border border-silver rounded-2xl overflow-hidden">
                  <div className="bg-navy text-white px-6 py-4">
                    <h3 className="text-lg font-bold">{group.oem}</h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-silver bg-bg">
                          <th className="text-left px-6 py-3 font-semibold text-text">Turbine Frame</th>
                          <th className="text-left px-6 py-3 font-semibold text-text">Model / Series</th>
                        </tr>
                      </thead>
                      <tbody>
                        {group.models.map((m) => (
                          <tr key={m.frame} className="border-b border-silver last:border-b-0 hover:bg-bg/50 transition-colors">
                            <td className="px-6 py-4 font-medium text-text">{m.frame}</td>
                            <td className="px-6 py-4 text-text-muted">{m.models}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-bg py-16 px-4 border-y border-silver">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-10">
              <div className="inline-flex items-center gap-2 text-orange text-sm font-semibold uppercase tracking-wider mb-3">
                <span className="w-6 h-px bg-orange" />
                Why AeroTurbineSpare
              </div>
              <h2 className="text-3xl font-black text-text">Why Choose Us for Combustion Liners</h2>
              <p className="text-text-muted mt-2">
                Use the model and part-identification details to prepare a precise sourcing request.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {WHY_US.map((item) => {
                const Icon = item.icon
                return (
                  <div key={item.title} className="bg-white border border-silver rounded-2xl p-6 text-center hover:border-orange/30 hover:shadow-md transition-all duration-200">
                    <div className="w-12 h-12 rounded-xl bg-orange/10 flex items-center justify-center mx-auto mb-4">
                      <Icon className="w-6 h-6 text-orange" />
                    </div>
                    <h3 className="text-base font-bold text-text mb-2">{item.title}</h3>
                    <p className="text-sm text-text-muted leading-relaxed">{item.description}</p>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        <section className="bg-white py-16 px-4">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 text-orange text-sm font-semibold uppercase tracking-wider mb-4">
              <span className="w-6 h-px bg-orange" />
              Get a Quote
            </div>
            <h2 className="text-3xl font-black text-text mb-4">Looking for a Combustion Liner?</h2>
            <p className="text-text-muted text-lg max-w-2xl mx-auto mb-8 leading-relaxed">
              Submit the part number, turbine model, combustor configuration, quantity,
              and required date for a sourcing review.
            </p>
            <a
              href={`${prefix || ''}/contact`}
              className="inline-flex items-center gap-2 bg-orange text-white font-bold px-8 py-4 rounded-xl hover:bg-orange/90 transition-colors text-lg"
            >
              Request a Quote
              <ArrowRight className="w-5 h-5" />
            </a>
          </div>
        </section>
      </main>

        <RelatedPages
          prefix={prefix}
          links={[
            { href: '/parts/fuel-nozzles', label: 'Fuel Nozzles', description: 'DLN and conventional fuel nozzle assemblies with OEM-equivalent flow numbers.' },
            { href: '/parts/turbine-blades', label: 'Turbine Blades', description: 'Stage 1-3 buckets and nozzles with DS/single-crystal material options.' },
            { href: '/ge-frame-6b-parts', label: 'GE Frame 6B Parts', description: 'MS6001B hot gas path and combustion components for the 42 MW platform.' },
            { href: '/ms6001-parts', label: 'GE MS6001 Parts', description: 'Frame 6 turbine spares and components for the full MS6001 series.' },
            { href: '/ge-frame-7fa-parts', label: 'GE Frame 7FA Parts', description: 'MS7001FA hot gas path, combustion, and turbine components for the 7FA platform.' },
            { href: '/parts/transition-pieces', label: 'Transition Pieces', description: 'Transition pieces and combustion ducts for can-annular turbine frames.' },
            { href: '/siemens-sgt800-parts', label: 'Siemens SGT-800 Parts', description: 'SGT-800 blades, vanes, and combustion hardware.' },
            { href: '/ge-lm2500-parts', label: 'GE LM2500 Parts', description: 'Aeroderivative LM2500 / LM2500+ / LM2500+G4 turbine spare parts.' },
            { href: '/products', label: 'Browse All Products', description: 'Browse turbine parts by OEM, platform, and component family.' },
            { href: '/contact', label: 'Request a Quote', description: 'Send a part number, model, or drawing reference for a sourcing request.' },
          ]}
        />

      <Footer />
    </div>
  );
}
