import type { Metadata } from 'next';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import RelatedPages from '@/components/seo/RelatedPages';
import { MapPin, Phone, Mail, Clock, Award, Globe, Shield, Zap } from 'lucide-react';
import { BreadcrumbJsonLd, AboutPageJsonLd } from '@/components/seo/JsonLd';
import { seoMeta } from '@/lib/seo';
import { SITE_PHONE_PRIMARY, SITE_PHONE_SECONDARY } from '@/lib/constants';

export const metadata: Metadata = seoMeta({
  title: 'About Us — Gas Turbine Parts Distributor',
  description:
    'Learn about AeroTurbineSpare and its focus on gas turbine and aerospace parts sourcing.',
  path: '/about',
  keywords: [
    'about AeroTurbineSpare', 'gas turbine parts distributor',
    'GE turbine parts sourcing',
    'Siemens turbine parts distributor', 'aerospace parts company',
  ],
  ogDescription: 'AeroTurbineSpare helps users browse gas turbine components and submit parts sourcing requests.',
  twitterDescription: 'Learn about AeroTurbineSpare and its gas turbine parts sourcing focus.',
});

// ─── Data ────────────────────────────────────────────────────────────────────

const CORE_VALUES = [
  {
    icon: Shield,
    title: 'Integrity',
    description:
      'Share the part number and application details, and ask us to clarify any listing information before ordering.',
  },
  {
    icon: Award,
    title: 'Quality',
    description:
      'Request the technical documents relevant to a specific part and confirm the requirements for your application.',
  },
  {
    icon: Zap,
    title: 'Speed',
    description:
      'Provide complete part and turbine details to help the team review your sourcing request.',
  },
  {
    icon: Globe,
    title: 'Global Reach',
    description:
      'For international requirements, include the destination so shipping and export requirements can be discussed.',
  },
];

const SOURCING_GUIDANCE = [
  {
    code: 'Part identification',
    body: 'For your request',
    description: 'Include the part number, turbine model, stage, and assembly position when known.',
    color: 'bg-blue-50 border-blue-200 text-blue-800',
  },
  {
    code: 'Fitment review',
    body: 'Confirm before ordering',
    description: 'Check the part against the applicable parts manual, drawing, and equipment configuration.',
    color: 'bg-purple-50 border-purple-200 text-purple-800',
  },
  {
    code: 'Availability & documents',
    body: 'Confirmed by quote',
    description: 'Availability, pricing, fitment, and supporting documentation are confirmed for each request.',
    color: 'bg-green-50 border-green-200 text-green-800',
  },
];

const TEAM = [
  {
    initials: 'RC',
    name: 'Robert Chen',
    title: 'Chief Executive Officer',
    bio: '20+ years in aerospace procurement. Former sourcing director at Heico Corporation.',
    bg: 'bg-navy',
  },
  {
    initials: 'SP',
    name: 'Sarah Patterson',
    title: 'Director of Quality Assurance',
    bio: 'AS9120 Lead Auditor. Previously with Boeing Global Services quality operations.',
    bg: 'bg-orange',
  },
  {
    initials: 'MK',
    name: 'Marcus Kowalski',
    title: 'VP of Global Procurement',
    bio: '15 years building aerospace supply chains across North America, Europe, and Asia-Pacific.',
    bg: 'bg-navy-dark',
  },
];

// ─── Page ────────────────────────────────────────────────────────────────────

export default function AboutPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <AboutPageJsonLd />
      <BreadcrumbJsonLd items={[
        { name: 'Home', url: '/' },
        { name: 'About', url: '/about' },
      ]} />

      <main className="flex-1">
        {/* ── Hero ──────────────────────────────────────────────────────── */}
        <section className="bg-navy text-white py-20 px-4 2xl:px-[40px]">
          <div className="max-w-4xl mx-auto text-center 2xl:px-[40px]">
            <div className="inline-flex items-center gap-2 text-orange text-sm font-semibold uppercase tracking-wider mb-4 2xl:text-base">
              <span className="w-6 h-px bg-orange" />
              Company
              <span className="w-6 h-px bg-orange" />
            </div>
            <h1 className="text-4xl sm:text-5xl font-black mb-4 leading-tight 2xl:text-6xl">
              About AeroTurbineSpare
            </h1>
            <p className="text-silver/80 text-xl max-w-2xl mx-auto leading-relaxed 2xl:text-2xl">
              Browse gas turbine components by manufacturer, platform, and part family,
              or send a request for sourcing support.
            </p>
          </div>
        </section>

        {/* ── Company Story ─────────────────────────────────────────────── */}
        <section className="bg-white py-16 px-4 2xl:px-[40px]">
          <div className="max-w-5xl mx-auto 2xl:px-[40px]">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div>
                <div className="inline-flex items-center gap-2 text-orange text-sm font-semibold uppercase tracking-wider mb-4 2xl:text-base">
                  <span className="w-6 h-px bg-orange" />
                  Our Story
                </div>
                <h2 className="text-3xl font-black text-text mb-6 2xl:text-4xl">
                  Built by Procurement Professionals, for Procurement Professionals
                </h2>
                <div className="space-y-4 text-text-muted leading-relaxed">
                  <p>
                    AeroTurbineSpare focuses on gas turbine and aerospace parts
                    sourcing. The product range is organized around manufacturers,
                    turbine platforms, component families, and part references.
                  </p>
                  <p>
                    Browse the product range to find listed components or submit a request
                    when you need help locating a part. Include the turbine model,
                    part number, and application details where available.
                  </p>
                  <p>
                    Before placing an order, confirm compatibility, availability,
                    pricing, and supporting documentation for the specific part and
                    equipment configuration.
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: 'Browse by', value: 'Platform' },
                  { label: 'Find by', value: 'Part number' },
                  { label: 'Explore', value: 'Component family' },
                  { label: 'Request', value: 'A quote' },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="bg-bg border border-silver rounded-2xl p-6 text-center"
                  >
                    <div className="text-3xl font-black text-navy mb-1 2xl:text-4xl">
                      {stat.value}
                    </div>
                    <div className="text-sm text-text-muted 2xl:text-base">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── Mission & Vision ──────────────────────────────────────────── */}
        <section className="bg-bg py-16 px-4 border-y border-silver 2xl:px-[40px]">
          <div className="max-w-5xl mx-auto 2xl:px-[40px]">
            <div className="text-center mb-10">
              <h2 className="text-3xl font-black text-text 2xl:text-4xl">Mission &amp; Vision</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-navy text-white rounded-2xl p-8">
                <div className="text-orange text-xs font-bold uppercase tracking-widest mb-3 2xl:text-sm">
                  Our Mission
                </div>
                <h3 className="text-xl font-bold mb-3 2xl:text-2xl">
                  Helping Users Identify Turbine Parts
                </h3>
                <p className="text-silver/80 leading-relaxed">
                  Our goal is to make it easier to identify turbine components and
                  provide the details needed for a sourcing request.
                </p>
              </div>
              <div className="bg-white border border-silver rounded-2xl p-8">
                <div className="text-orange text-xs font-bold uppercase tracking-widest mb-3 2xl:text-sm">
                  Our Vision
                </div>
                <h3 className="text-xl font-bold text-text mb-3 2xl:text-2xl">
                  A Clearer Parts Sourcing Experience
                </h3>
                <p className="text-text-muted leading-relaxed">
                  We aim to help procurement teams navigate component categories,
                  identify relevant part references, and request the information
                  needed to evaluate a sourcing option.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ── Core Values ───────────────────────────────────────────────── */}
        <section className="bg-white py-16 px-4 2xl:px-[40px]">
          <div className="max-w-5xl mx-auto 2xl:px-[40px]">
            <div className="text-center mb-12">
              <div className="inline-flex items-center gap-2 text-orange text-sm font-semibold uppercase tracking-wider mb-3 2xl:text-base">
                <span className="w-6 h-px bg-orange" />
                What We Stand For
              </div>
              <h2 className="text-3xl font-black text-text 2xl:text-4xl">Core Values</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {CORE_VALUES.map((v) => {
                const Icon = v.icon;
                return (
                  <div
                    key={v.title}
                    className="bg-bg border border-silver rounded-2xl p-6 text-center hover:border-orange/30 hover:shadow-md transition-all duration-200"
                  >
                    <div className="w-12 h-12 rounded-xl bg-orange/10 flex items-center justify-center mx-auto mb-4">
                      <Icon className="w-6 h-6 text-orange" />
                    </div>
                    <h3 className="text-base font-bold text-text mb-2 2xl:text-lg">{v.title}</h3>
                    <p className="text-sm text-text-muted leading-relaxed 2xl:text-base">
                      {v.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ── Sourcing guidance ─────────────────────────────────────────── */}
        <section className="bg-bg py-16 px-4 border-y border-silver 2xl:px-[40px]">
          <div className="max-w-5xl mx-auto 2xl:px-[40px]">
            <div className="text-center mb-12">
              <div className="inline-flex items-center gap-2 text-orange text-sm font-semibold uppercase tracking-wider mb-3 2xl:text-base">
                <span className="w-6 h-px bg-orange" />
                Before You Order
              </div>
              <h2 className="text-3xl font-black text-text 2xl:text-4xl">Sourcing Information</h2>
              <p className="text-text-muted mt-2">
                Confirm fitment, availability, pricing, and supporting documents for
                each specific requirement.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {SOURCING_GUIDANCE.map((cert) => (
                <div
                  key={cert.code}
                  className={`rounded-2xl border-2 p-6 ${cert.color}`}
                >
                  <div className="text-2xl font-black mb-1 2xl:text-3xl">{cert.code}</div>
                  <div className="text-xs font-semibold uppercase tracking-wider opacity-70 mb-3 2xl:text-sm">
                    Issued by {cert.body}
                  </div>
                  <p className="text-sm leading-relaxed opacity-80 2xl:text-base">
                    {cert.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Team ──────────────────────────────────────────────────────── */}
        <section className="bg-white py-16 px-4 2xl:px-[40px]">
          <div className="max-w-5xl mx-auto 2xl:px-[40px]">
            <div className="text-center mb-12">
              <div className="inline-flex items-center gap-2 text-orange text-sm font-semibold uppercase tracking-wider mb-3 2xl:text-base">
                <span className="w-6 h-px bg-orange" />
                Leadership
              </div>
              <h2 className="text-3xl font-black text-text 2xl:text-4xl">Meet the Team</h2>
              <p className="text-text-muted mt-2">
                Contact our team with questions about parts and sourcing requirements.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {TEAM.map((member) => (
                <div
                  key={member.name}
                  className="bg-bg border border-silver rounded-2xl p-6 text-center hover:shadow-md transition-shadow"
                >
                  <div
                    className={`w-20 h-20 rounded-full ${member.bg} text-white flex items-center justify-center mx-auto mb-4 text-2xl font-black`}
                  >
                    {member.initials}
                  </div>
                  <h3 className="font-bold text-text text-base mb-0.5 2xl:text-lg">
                    {member.name}
                  </h3>
                  <div className="text-orange text-xs font-semibold uppercase tracking-wide mb-3 2xl:text-sm">
                    {member.title}
                  </div>
                  <p className="text-sm text-text-muted leading-relaxed 2xl:text-base">
                    {member.bio}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Office ────────────────────────────────────────────────────── */}
        <section className="bg-bg py-16 px-4 border-t border-silver 2xl:px-[40px]">
          <div className="max-w-5xl mx-auto 2xl:px-[40px]">
            <div className="text-center mb-10">
              <div className="inline-flex items-center gap-2 text-orange text-sm font-semibold uppercase tracking-wider mb-3 2xl:text-base">
                <span className="w-6 h-px bg-orange" />
                Find Us
              </div>
              <h2 className="text-3xl font-black text-text 2xl:text-4xl">Our Office</h2>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Contact details */}
              <div className="space-y-6">
                <div className="bg-white border border-silver rounded-2xl p-6">
                  <h3 className="font-bold text-text mb-4">Contact Information</h3>
                  <ul className="space-y-4">
                    <li className="flex items-start gap-3 text-sm text-text-muted 2xl:text-base">
                      <MapPin className="w-5 h-5 text-orange flex-shrink-0 mt-0.5" />
                      <div>
                        <div className="font-semibold text-text">Headquarters</div>
                        <span>12436 FM 1960 Rd W Unit #1480, <br />Houston, TX 77065, USA</span>
                      </div>
                    </li>
                    {SITE_PHONE_PRIMARY && (
                      <li className="flex items-center gap-3 text-sm 2xl:text-base">
                        <Phone className="w-5 h-5 text-orange flex-shrink-0" />
                        <a
                          href={`tel:+${SITE_PHONE_PRIMARY.replace(/\D/g, '')}`}
                          className="text-text hover:text-orange transition-colors font-medium"
                        >
                          {SITE_PHONE_PRIMARY}
                        </a>
                      </li>
                    )}
                    {SITE_PHONE_SECONDARY && (
                      <li className="flex items-center gap-3 text-sm 2xl:text-base">
                        <Phone className="w-5 h-5 text-orange flex-shrink-0" />
                        <a
                          href={`tel:+${SITE_PHONE_SECONDARY.replace(/\D/g, '')}`}
                          className="text-text hover:text-orange transition-colors font-medium"
                        >
                          {SITE_PHONE_SECONDARY}
                        </a>
                      </li>
                    )}
                    <li className="flex items-center gap-3 text-sm 2xl:text-base">
                      <Mail className="w-5 h-5 text-orange flex-shrink-0" />
                      <a
                        href="https://mail.google.com/mail/?view=cm&fs=1&to=contact@aeroturbinespare.com"
                        className="text-text hover:text-orange transition-colors"
                        target="_blank"
                      >
                        contact@aeroturbinespare.com
                      </a>
                    </li>
                  </ul>
                </div>

                <div className="bg-white border border-silver rounded-2xl p-6">
                  <h3 className="font-bold text-text mb-4 flex items-center gap-2">
                    <Clock className="w-5 h-5 text-orange" />
                    Business Hours
                  </h3>
                  <dl className="space-y-2 text-sm 2xl:text-base">
                    {[
                      { day: 'Monday – Friday', hours: '7:00 AM – 7:00 PM EST' },
                      { day: 'Saturday', hours: '9:00 AM – 3:00 PM EST' },
                      { day: 'Sunday', hours: 'Closed (AOG line active)' },
                    ].map((row) => (
                      <div key={row.day} className="flex justify-between gap-4">
                        <dt className="font-medium text-text">{row.day}</dt>
                        <dd className="text-text-muted">{row.hours}</dd>
                      </div>
                    ))}
                  </dl>
                  <div className="mt-4 flex items-center gap-2 text-xs text-success font-semibold 2xl:text-sm">
                    <span className="w-2 h-2 rounded-full bg-success" />
                    Urgent requirements: include timing details in your request
                  </div>
                </div>
              </div>

              {/* Map placeholder */}
              <div className="bg-silver rounded-2xl flex items-center justify-center min-h-64 border border-silver-dark">
                <div className="text-center text-text-muted">
                  <MapPin className="w-10 h-10 mx-auto mb-2 opacity-40" />
                  <div className="text-sm font-medium 2xl:text-base">Map Placeholder</div>
                  <div className="text-xs mt-1 2xl:text-sm">
                    12436 FM 1960 Rd W Unit #1480, <br />Houston, TX 77065, USA
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
        {/* ── Explore internal links ────────────────────────────────────── */}
        <RelatedPages
          title="Explore AeroTurbineSpare"
          links={[
            { href: '/products', label: 'Products', description: 'Browse gas turbine components by platform, category, or part number.' },
            { href: 'https://mail.google.com/mail/?view=cm&fs=1&to=sales@aeroturbinespare.com', label: 'Request a Quote', description: 'Submit your part and application details for sourcing review.' },
            { href: '/quality', label: 'Quality Assurance', description: 'Review product documentation requirements for a specific part.' },
            { href: '/industries', label: 'Industries We Serve', description: 'Power generation, oil & gas, marine, and industrial operators.' },
            { href: '/cross-reference', label: 'Cross-Reference Tool', description: 'Explore cross-reference information for turbine part numbers.' },
            { href: '/blog', label: 'Knowledge Base', description: 'Guides and insights on turbine parts sourcing and maintenance.' },
          ]}
        />
      </main>

      <Footer />
    </div>
  );
}
