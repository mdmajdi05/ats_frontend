import type { Metadata } from 'next';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { Flame, Zap, Truck, ClipboardCheck, ArrowRight, Search, Droplets, Wind } from 'lucide-react';
import { BreadcrumbJsonLd } from '@/components/seo/JsonLd';
import { SchemaInjector } from '@/components/seo/SchemaInjector';
import RelatedPages from '@/components/seo/RelatedPages';
import { buildHreflang } from '@/lib/seo';
import { SITE_URL, SITE_NAME, OG_IMAGE } from '@/lib/constants';
import { withCountryMetadata } from '@/lib/country-seo';

const baseMetadata: Metadata = {
  title: 'Gas Turbine Fuel Nozzles by OEM and System',
  description: 'Browse gas turbine fuel nozzles by OEM, turbine platform, and combustion system. Include the model, nozzle position, fuel type, and part reference in a sourcing request.',
  keywords: [
    'gas turbine fuel nozzles', 'GE fuel nozzle', 'Siemens SGT fuel nozzle',
    'Rolls-Royce fuel nozzle', 'Solar Turbines fuel nozzle',
    'GE DLN fuel nozzle', 'GE Frame 6B fuel nozzle', 'GE Frame 7FA fuel nozzle',
    'LM2500 fuel nozzle', 'LM6000 fuel nozzle',
    'frame 6b fuel nozzle DLN 1', 'frame 6b dual fuel nozzle',
    'frame 7fa fuel nozzle DLN 2.6', 'GE LM2500 fuel nozzle assembly',
    'fuel nozzle flow test and repair', 'DLN 1 premix fuel nozzle',
    'MS6001 primary fuel nozzle',
  ],
  alternates: {
    canonical: `${SITE_URL}/parts/fuel-nozzles`,
    languages: buildHreflang('/parts/fuel-nozzles'),
  },
  openGraph: {
    title: 'Gas Turbine Fuel Nozzles — GE, Siemens, Rolls-Royce & Solar',
    description: 'Browse gas turbine fuel nozzles by OEM, turbine platform, and combustion system.',
    url: `${SITE_URL}/parts/fuel-nozzles`,
    siteName: SITE_NAME,
    type: 'website',
    locale: 'en_US',
    images: [{ url: OG_IMAGE, width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Gas Turbine Fuel Nozzles — GE, Siemens, Rolls-Royce & Solar',
    description: 'Browse gas turbine fuel nozzles by OEM, turbine platform, and combustion system.',
    images: [OG_IMAGE],
  },
  robots: { index: true, follow: true },
};
export const generateMetadata = withCountryMetadata(
  baseMetadata,
  '/parts/fuel-nozzles',
);


const TYPES = [
  {
    icon: Flame,
    title: 'DLN Nozzles',
    description: 'Dry Low NOx fuel nozzles designed for lean-premixed combustion. Compatible with GE DLN-1, DLN-2.0, DLN-2.6, and DLN-2.6+ combustion systems for Frame 6B, 7E, 7FA, 9E, and 9FA turbines.',
  },
  {
    icon: Droplets,
    title: 'MNQC Nozzles',
    description: 'Multi-Nozzle Quiet Combustion fuel nozzles for GE HA-class turbines. Precision-engineered for ultra-low emissions and extended maintenance intervals on 7HA and 9HA platforms.',
  },
  {
    icon: Wind,
    title: 'Primary & Secondary Nozzles',
    description: 'Primary (pilot) and secondary (main) fuel nozzles for staged combustion systems. Each nozzle is flow-tested and matched to ensure even fuel distribution across all combustor baskets.',
  },
  {
    icon: Droplets,
    title: 'Liquid Fuel Nozzles',
    description: 'Atomizing fuel nozzles for liquid fuel operation including diesel, heavy fuel oil (HFO), and crude. Designed for dual-fuel turbines requiring reliable liquid fuel backup capability.',
  },
  {
    icon: Wind,
    title: 'Gas Fuel Nozzles',
    description: 'Gas-only and dual-fuel gas nozzles for natural gas, landfill gas, and syngas applications. Available with various tip configurations to match specific fuel composition and heating value.',
  },
];

const FRAMES = [
  {
    oem: 'GE Gas Turbines',
    models: [
      { frame: 'GE Frame 6B', models: 'MS6001B — DLN-1 / DLN-2.0' },
      { frame: 'GE Frame 7E', models: 'MS7001E — DLN-1 / Standard' },
      { frame: 'GE Frame 7EA', models: 'MS7001EA — DLN-1 / DLN-2.0+' },
      { frame: 'GE Frame 7FA', models: 'MS7001FA — DLN-2.0 / DLN-2.6' },
      { frame: 'GE Frame 9E', models: 'MS9001E — DLN-1 / DLN-2.0' },
      { frame: 'GE Frame 9FA', models: 'MS9001FA — DLN-2.0 / DLN-2.6' },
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
    title: 'Nozzle identification',
    description: 'Identify the nozzle by turbine model, combustion system, nozzle position, and fuel configuration.',
  },
  {
    icon: Search,
    title: 'Platform cross-reference',
    description: 'Browse the listed OEMs and turbine frames, then include the exact combustion system in your request.',
  },
  {
    icon: Zap,
    title: 'Sourcing request',
    description: 'Send the identifying details for the nozzle so the request can be reviewed against the intended turbine application.',
  },
  {
    icon: Truck,
    title: 'Technical details',
    description: 'Include fuel type, nozzle position, and drawing or part references when available.',
  },
];

export default async function FuelNozzlesPage({ params }: { params: Promise<{ country: string }> }) {
  const { country } = await params
  const prefix = country ? `/${country}` : ''
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <BreadcrumbJsonLd items={[
        { name: 'Home', url: prefix || '/' },
        { name: 'Parts', url: `${prefix || ''}/parts` },
        { name: 'Fuel Nozzles', url: `${prefix || ''}/parts/fuel-nozzles` },
      ]} />
      <SchemaInjector pageKey="fuel-nozzles" />

      <main id="main-content" className="flex-1">
        <section className="bg-navy text-white py-20 px-4">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 text-orange text-sm font-semibold uppercase tracking-wider mb-4">
              <span className="w-6 h-px bg-orange" />
              Fuel System
              <span className="w-6 h-px bg-orange" />
            </div>
            <h1 className="text-4xl sm:text-5xl font-black mb-4 leading-tight">
              Fuel Nozzles for All Major Turbine Frames
            </h1>
            <p className="text-silver/80 text-xl max-w-3xl mx-auto leading-relaxed">
              Explore gas turbine fuel nozzles by OEM, platform, and combustion
              system. Use the frame list below to narrow the application before requesting a cross-reference.
            </p>
          </div>
        </section>

        <section className="bg-white py-16 px-4">
          <div className="max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 text-orange text-sm font-semibold uppercase tracking-wider mb-4">
              <span className="w-6 h-px bg-orange" />
              Overview
            </div>
            <h2 className="text-3xl font-black text-text mb-6">What Is a Fuel Nozzle?</h2>
            <div className="space-y-4 text-text-muted leading-relaxed">
              <p>
                A fuel nozzle is the precision component that injects and atomizes fuel
                into the combustion chamber of a gas turbine. It determines how efficiently
                fuel mixes with compressed air, directly impacting flame stability, emissions
                output, combustion dynamics, and overall turbine performance. Also referred to
                as a fuel injector or atomizer, it is one of the most critical wear items in
                the hot gas path.
              </p>
              <p>
                Modern gas turbines use advanced nozzle designs such as Dry Low NOx (DLN)
                and Multi-Nozzle Quiet Combustion (MNQC) systems to achieve stringent
                emissions targets while maintaining stable combustion across all load ranges.
                Whether you need a replacement for a scheduled outage, an upgrade to a newer
                emissions-compliant design, confirm the required nozzle position, fuel
                configuration, and turbine build level against the applicable technical documentation.
              </p>
            </div>
          </div>
        </section>

        <section className="bg-bg py-16 px-4 border-y border-silver">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-10">
              <div className="inline-flex items-center gap-2 text-orange text-sm font-semibold uppercase tracking-wider mb-3">
                <span className="w-6 h-px bg-orange" />
                Nozzle Types
              </div>
              <h2 className="text-3xl font-black text-text">Fuel Nozzle Types We Supply</h2>
              <p className="text-text-muted mt-2 max-w-2xl mx-auto">
                From DLN to liquid fuel atomizers, we carry every major fuel nozzle configuration.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {TYPES.map((t) => {
                const Icon = t.icon
                return (
                  <div key={t.title} className="bg-white border border-silver rounded-2xl p-6 hover:border-orange/30 hover:shadow-md transition-all duration-200">
                    <div className="w-12 h-12 rounded-xl bg-orange/10 flex items-center justify-center mb-4">
                      <Icon className="w-6 h-6 text-orange" />
                    </div>
                    <h3 className="text-lg font-bold text-text mb-2">{t.title}</h3>
                    <p className="text-sm text-text-muted leading-relaxed">{t.description}</p>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        <section className="bg-white py-16 px-4">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-10">
              <div className="inline-flex items-center gap-2 text-orange text-sm font-semibold uppercase tracking-wider mb-3">
                <span className="w-6 h-px bg-orange" />
                Turbine Frames
              </div>
              <h2 className="text-3xl font-black text-text">Fuel Nozzles by Frame</h2>
              <p className="text-text-muted mt-2 max-w-2xl mx-auto">
                Review the listed frames and combustion system names. Nozzle compatibility
                depends on the turbine build, fuel configuration, and part-number revision.
              </p>
            </div>
            <div className="space-y-8">
              {FRAMES.map((group) => (
                <div key={group.oem} className="bg-bg border border-silver rounded-2xl overflow-hidden">
                  <div className="bg-navy text-white px-6 py-4">
                    <h3 className="text-lg font-bold">{group.oem}</h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-silver bg-white">
                          <th className="text-left px-6 py-3 font-semibold text-text">Turbine Frame</th>
                          <th className="text-left px-6 py-3 font-semibold text-text">Model / Combustion System</th>
                        </tr>
                      </thead>
                      <tbody>
                        {group.models.map((m) => (
                          <tr key={m.frame} className="border-b border-silver last:border-b-0 hover:bg-white/50 transition-colors bg-white">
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

        <section className="bg-white py-16 px-4">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-10">
              <div className="inline-flex items-center gap-2 text-orange text-sm font-semibold uppercase tracking-wider mb-3">
                <span className="w-6 h-px bg-orange" />
                Why AeroTurbineSpare
              </div>
              <h2 className="text-3xl font-black text-text">Why Choose Us for Fuel Nozzles</h2>
              <p className="text-text-muted mt-2">
                Use the model and part-identification details to prepare a precise sourcing request.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {WHY_US.map((item) => {
                const Icon = item.icon
                return (
                  <div key={item.title} className="bg-bg border border-silver rounded-2xl p-6 text-center hover:border-orange/30 hover:shadow-md transition-all duration-200">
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

        <section className="bg-bg py-16 px-4 border-t border-silver">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 text-orange text-sm font-semibold uppercase tracking-wider mb-4">
              <span className="w-6 h-px bg-orange" />
              Get a Quote
            </div>
            <h2 className="text-3xl font-black text-text mb-4">Looking for a Fuel Nozzle?</h2>
            <p className="text-text-muted text-lg max-w-2xl mx-auto mb-8 leading-relaxed">
              Submit the part number, turbine model, nozzle position, fuel configuration,
              quantity, and required date for a sourcing review.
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
            { href: '/parts/combustion-liners', label: 'Combustion Liners', description: 'Can-annular combustion liners for GE, Siemens, Rolls-Royce, and Solar turbines.' },
            { href: '/parts/turbine-blades', label: 'Turbine Blades', description: 'Stage 1-3 buckets and nozzles with DS/single-crystal material options.' },
            { href: '/ge-frame-6b-parts', label: 'GE Frame 6B Parts', description: 'MS6001B hot gas path and combustion components for the 42 MW platform.' },
            { href: '/ms6001-parts', label: 'GE MS6001 Parts', description: 'Frame 6 turbine spares and components for the full MS6001 series.' },
            { href: '/ge-lm2500-parts', label: 'GE LM2500 Parts', description: 'Aeroderivative LM2500 / LM2500+ / LM2500+G4 turbine spare parts.' },
            { href: '/ge-frame-7fa-parts', label: 'GE Frame 7FA Parts', description: 'MS7001FA hot gas path, combustion, and turbine components for the 7FA platform.' },
            { href: '/ms7001-parts', label: 'GE MS7001 Parts', description: 'Frame 7 turbine spares and components for the full MS7001 series.' },
            { href: '/parts/turbine-discs', label: 'Turbine Discs & Rotors', description: 'Turbine discs and rotor assemblies organized by OEM and model.' },
            { href: '/siemens-sgt800-parts', label: 'Siemens SGT-800 Parts', description: 'SGT-800 blades, vanes, and combustion hardware.' },
            { href: '/products', label: 'Browse All Products', description: 'Browse turbine parts by OEM, platform, and component family.' },
            { href: '/contact', label: 'Request a Quote', description: 'Send a part number, model, or drawing reference for a sourcing request.' },
          ]}
        />

      <Footer />
    </div>
  );
}
