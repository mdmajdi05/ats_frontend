import type { Metadata } from 'next';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { Shield, Award, Zap, Globe, Box, Wind, Flame, Gauge, Cog, Activity, Cpu } from 'lucide-react';
import { BreadcrumbJsonLd } from '@/components/seo/JsonLd';
import { SchemaInjector } from '@/components/seo/SchemaInjector';
import RelatedPages from '@/components/seo/RelatedPages';
import CountriesWeServe from '@/components/country/CountriesWeServe';
import { buildHreflang } from '@/lib/seo';
import { SITE_URL, SITE_NAME, OG_IMAGE } from '@/lib/constants';
import { withCountryMetadata } from '@/lib/country-seo';

const baseMetadata: Metadata = {
  title: 'GE LM2500 Parts — Blades, Fuel Nozzles',
  description: 'Browse GE LM2500, LM2500+, and LM2500+G4 turbine parts by module and component family.',
  keywords: [
    'GE LM2500 parts', 'LM2500+ gas turbine parts', 'LM2500+G4 parts',
    'LM2500 DLE parts', 'gas generator module', 'power turbine blades',
    'combustor parts LM2500', 'fuel nozzles GE', 'aeroderivative turbine parts',
    'marine gas turbine parts', 'industrial gas turbine components',
  ],
  alternates: {
    canonical: `${SITE_URL}/ge-lm2500-parts`,
    languages: buildHreflang('/ge-lm2500-parts'),
  },
  openGraph: {
    title: 'GE LM2500 Parts — Turbine Blades, Fuel Nozzles & Combustion',
    description: 'Browse GE LM2500, LM2500+, and LM2500+G4 turbine parts by module and component family.',
    url: `${SITE_URL}/ge-lm2500-parts`,
    siteName: SITE_NAME,
    type: 'website',
    locale: 'en_US',
    images: [{ url: OG_IMAGE, width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'GE LM2500 Parts — Turbine Blades, Fuel Nozzles & Combustion',
    description: 'Browse GE LM2500 turbine component categories, including blades, fuel nozzles, combustion, and power turbine parts.',
    images: [OG_IMAGE],
  },
  robots: { index: true, follow: true },
};
export const generateMetadata = withCountryMetadata(
  baseMetadata,
  '/ge-lm2500-parts',
);


const VARIANTS = [
  { name: 'LM2500', power: '21 MW', efficiency: '36%', applications: 'Marine propulsion, industrial power, pipeline compression' },
  { name: 'LM2500+', power: '30 MW', efficiency: '38%', applications: 'Naval, cruise ships, oil & gas platforms' },
  { name: 'LM2500+G4', power: '33 MW', efficiency: '39%', applications: 'High-output marine, combined-cycle, LNG carriers' },
  { name: 'LM2500 DLE', power: '21-30 MW', efficiency: '36-38%', applications: 'Onshore pipelines, power gen requiring low NOx emissions' },
];

const PARTS_CATEGORIES = [
  {
    icon: Wind,
    title: 'Gas Generator Module Components',
    items: ['Compressor rotor assemblies & stator vanes', 'Variable inlet guide vanes (VIGV)', 'High-pressure compressor blades & discs', 'Turbine center frame & diffuser', 'Accessory gearbox & drive train parts'],
  },
  {
    icon: Cog,
    title: 'Power Turbine Blades & Nozzles',
    items: ['Stage 1 & 2 power turbine blades (N5/N5A single crystal)', 'Power turbine nozzle assemblies & shrouds', 'Turbine exhaust frame & strut fairings', 'Tip seals, honeycomb seals & abradable coatings', 'Disk & spacer assemblies for LP turbine'],
  },
  {
    icon: Flame,
    title: 'Combustor Parts',
    items: ['Annular combustor liner assemblies', 'Combustion casing & inner/outer support rings', 'Cross-fire tubes & igniter plugs', 'Dilution & cooling hole panels', 'Combustor dome assemblies & heat shields'],
  },
  {
    icon: Gauge,
    title: 'Fuel Nozzles & Fuel Manifolds',
    items: ['Gas & liquid fuel nozzles', 'Dual-fuel nozzle assemblies', 'Fuel manifold & distribution tubes', 'Atomizer & check valve components', 'Fuel purge & drain systems'],
  },
  {
    icon: Box,
    title: 'Bearings & Seals',
    items: ['Thrust & journal bearings (tilting pad)', 'Carbon face & labyrinth seals', 'Squeeze film damper bearings', 'Bearing housings & support structures', 'Oil seals & buffer air seals'],
  },
  {
    icon: Activity,
    title: 'Sensors & Instrumentation',
    items: ['Gas path thermocouples & RTDs', 'Vibration probes & accelerometers', 'Speed pickups & magnetic sensors', 'Pressure transmitters & differential pressure switches', 'Flame detectors & exhaust gas temperature sensors'],
  },
  {
    icon: Cpu,
    title: 'Control System Parts',
    items: ['Speedtronic Mark V & Mark VI control modules', 'Servo valves & actuators', 'LVDT position sensors', 'I/O cards & power supply modules', 'HMI panels & communication interface boards'],
  },
];

const WHY_US = [
  {
    icon: Shield,
    title: 'Part Documentation',
    description: 'Request available documentation for the specific LM2500 part and confirm the requirements for your application.',
  },
  {
    icon: Zap,
    title: 'Quote Requests',
    description: 'Provide the turbine variant, part reference, quantity, and required date for a sourcing review.',
  },
  {
    icon: Award,
    title: 'Component Categories',
    description: 'Browse gas generator, power turbine, and hot section components by LM2500 variant and part family.',
  },
  {
    icon: Globe,
    title: 'Shipping Details',
    description: 'Provide your destination in the RFQ so shipping and any applicable export requirements can be reviewed.',
  },
];

export default async function GeLm2500PartsPage({ params }: { params: Promise<{ country: string }> }) {
  const { country } = await params
  const prefix = country ? `/${country}` : ''
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <BreadcrumbJsonLd items={[
        { name: 'Home', url: prefix || '/' },
        { name: 'GE LM2500 Parts', url: `${prefix || ''}/ge-lm2500-parts` },
      ]} />
      <SchemaInjector
        pageKey="ge-lm2500-parts"
        staticSchemas={[
          {
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            name: 'GE LM2500 Gas Turbine Parts',
            description: 'GE LM2500, LM2500+, LM2500+G4, and LM2500 DLE gas turbine components organized by module and part family.',
            about: { '@type': 'Brand', name: 'GE Aerospace' },
          },
        ]}
      />

      <main id="main-content" className="flex-1">
        <section className="bg-navy text-white py-20 px-4">
          <div className="max-w-5xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 text-orange text-sm font-semibold uppercase tracking-wider mb-4">
              <span className="w-6 h-px bg-orange" />
              GE LM2500 Series
              <span className="w-6 h-px bg-orange" />
            </div>
            <h1 className="text-4xl sm:text-5xl font-black mb-4 leading-tight">
              GE LM2500 Parts — All Variants
            </h1>
            <p className="text-silver/80 text-xl max-w-3xl mx-auto leading-relaxed mb-8">
              Browse gas generator, power turbine, and hot section components for LM2500, LM2500+, LM2500+G4, and LM2500 DLE by module and part family.
            </p>
            <a
              href={`https://mail.google.com/mail/?view=cm&fs=1&to=sales@aeroturbinespare.com`}
              className="inline-block bg-orange text-white font-bold px-8 py-3 rounded-lg hover:bg-orange/90 transition-colors"
            >
              Request a Quote
            </a>
          </div>
        </section>

        <section className="bg-white py-16 px-4">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-12">
              <div className="inline-flex items-center gap-2 text-orange text-sm font-semibold uppercase tracking-wider mb-3">
                <span className="w-6 h-px bg-orange" />
                Platform Overview
              </div>
              <h2 className="text-3xl font-black text-text">The GE LM2500 Aeroderivative Family</h2>
              <p className="text-text-muted mt-3 max-w-2xl mx-auto">
                Derived from the CF6-6 aircraft engine, the LM2500 is GE&apos;s most successful aeroderivative gas turbine platform — spanning 21-33 MW with proven reliability across marine, industrial, and pipeline applications.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {VARIANTS.map((v) => (
                <div key={v.name} className="bg-bg border border-silver rounded-2xl p-6 hover:border-orange/30 transition-colors">
                  <h3 className="text-xl font-black text-text mb-3">{v.name}</h3>
                  <div className="space-y-2 text-sm text-text-muted mb-4">
                    <div className="flex justify-between">
                      <span>Power Output</span>
                      <span className="font-semibold text-text">{v.power}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Efficiency</span>
                      <span className="font-semibold text-text">{v.efficiency}</span>
                    </div>
                  </div>
                  <p className="text-xs text-text-muted leading-relaxed">{v.applications}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-bg py-16 px-4 border-y border-silver">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <div className="inline-flex items-center gap-2 text-orange text-sm font-semibold uppercase tracking-wider mb-3">
                <span className="w-6 h-px bg-orange" />
                Products
              </div>
              <h2 className="text-3xl font-black text-text">LM2500 Component Categories</h2>
              <p className="text-text-muted mt-3 max-w-2xl mx-auto">
                Browse component families by LM2500 variant. Confirm fitment, availability, pricing, and supporting documentation for a specific part through an RFQ.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {PARTS_CATEGORIES.map((cat) => {
                const Icon = cat.icon;
                return (
                  <div key={cat.title} className="bg-white border border-silver rounded-2xl p-6 hover:shadow-md transition-shadow">
                    <div className="w-12 h-12 rounded-xl bg-orange/10 flex items-center justify-center mb-4">
                      <Icon className="w-6 h-6 text-orange" />
                    </div>
                    <h3 className="text-lg font-bold text-text mb-3">{cat.title}</h3>
                    <ul className="space-y-2">
                      {cat.items.map((item) => (
                        <li key={item} className="text-sm text-text-muted flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-orange flex-shrink-0 mt-1.5" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="bg-white py-16 px-4">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-12">
              <div className="inline-flex items-center gap-2 text-orange text-sm font-semibold uppercase tracking-wider mb-3">
                <span className="w-6 h-px bg-orange" />
                Why AeroTurbineSpare
              </div>
              <h2 className="text-3xl font-black text-text">Why Choose Us for LM2500 Parts</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {WHY_US.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="bg-bg border border-silver rounded-2xl p-6 text-center hover:border-orange/30 hover:shadow-md transition-all duration-200">
                    <div className="w-12 h-12 rounded-xl bg-orange/10 flex items-center justify-center mx-auto mb-4">
                      <Icon className="w-6 h-6 text-orange" />
                    </div>
                    <h3 className="text-base font-bold text-text mb-2">{item.title}</h3>
                    <p className="text-sm text-text-muted leading-relaxed">{item.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <CountriesWeServe />

        <section className="bg-navy text-white py-20 px-4">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 text-orange text-sm font-semibold uppercase tracking-wider mb-4">
              <span className="w-6 h-px bg-orange" />
              Get Started
            </div>
            <h2 className="text-3xl sm:text-4xl font-black mb-4">Need LM2500 Parts? Let&apos;s Talk.</h2>
            <p className="text-silver/80 text-lg mb-8 leading-relaxed">
              Share the turbine variant, part reference, and quantity for a sourcing review.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href={`https://mail.google.com/mail/?view=cm&fs=1&to=sales@aeroturbinespare.com`}
                className="inline-block bg-orange text-white font-bold px-8 py-3 rounded-lg hover:bg-orange/90 transition-colors"
                target="_blank"
              >
                Request a Quote
              </a>
              <a
                href={`${prefix || ''}/contact`}
                className="inline-block border border-white/30 text-white font-semibold px-8 py-3 rounded-lg hover:bg-white/10 transition-colors"
              >
                Contact Us
              </a>
            </div>
          </div>
        </section>
      </main>

        <RelatedPages
          prefix={prefix}
          links={[
            { href: '/ge-lm6000-parts', label: 'GE LM6000 Parts', description: 'Aeroderivative LM6000 / LM6000-PC / LM6000-PF turbine spare parts.' },
            { href: '/ge-frame-6b-parts', label: 'GE Frame 6B Parts', description: 'MS6001B hot gas path and combustion components for the 42 MW platform.' },
            { href: '/ge-frame-7fa-parts', label: 'GE Frame 7FA Parts', description: 'MS7001FA hot gas path, combustion, and turbine components for the 7FA platform.' },
            { href: '/parts/combustion-liners', label: 'Combustion Liners', description: 'Can-annular combustion liners for GE, Siemens, Rolls-Royce, and Solar turbines.' },
            { href: '/parts/fuel-nozzles', label: 'Fuel Nozzles', description: 'DLN and conventional fuel nozzle assemblies with OEM-equivalent flow numbers.' },
            { href: '/parts/turbine-blades', label: 'Turbine Blades', description: 'Stage 1-3 buckets and nozzles with DS/single-crystal material options.' },
            { href: '/parts/turbine-shrouds', label: 'Turbine Shrouds', description: 'Stage 1-3 shroud blocks, seals, and retention hardware for every major frame.' },
            { href: '/parts/turbine-discs', label: 'Turbine Discs & Rotors', description: 'Turbine discs and rotor assemblies organized by OEM and model.' },
            { href: '/parts/transition-pieces', label: 'Transition Pieces', description: 'Transition pieces and combustion ducts for can-annular turbine frames.' },
            { href: '/products', label: 'Browse All Products', description: 'Browse turbine parts by OEM, platform, and component family.' },
            { href: '/contact', label: 'Request a Quote', description: 'Send a part number, model, or drawing reference for a sourcing request.' },
          ]}
        />

      <Footer />
    </div>
  );
}
