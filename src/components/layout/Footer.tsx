'use client';

import React from 'react';
import Link from 'next/link';
import { Mail, MapPin, Phone, ExternalLink } from 'lucide-react';
import AeroLogo from '@/components/branding/AeroLogo';
import { useSiteConfig } from '@/hooks/useSiteConfig';
import { industriesData } from '@/data';

const QUICK_LINKS = [
  { label: 'Products',      href: '/products' },
  { label: 'Request a Quote',    href: 'https://mail.google.com/mail/?view=cm&fs=1&to=sales@aeroturbinespare.com' },
  { label: 'Urgent Buy',         href: 'https://mail.google.com/mail/?view=cm&fs=1&to=sales@aeroturbinespare.com' },
  { label: 'Sell Excess Inventory', href: '/inventory' },
  { label: 'Order Tracking',     href: '/dashboard/orders' },
  { label: 'Cross-Reference Tool', href: '/cross-reference' },
  { label: 'All Categories',     href: '/categories' },
  { label: 'Knowledge Base',     href: '/blog' },
];

const POPULAR_PARTS = [
  { label: 'Turbine Blades',       href: '/parts/turbine-blades' },
  { label: 'Fuel Nozzles',         href: '/parts/fuel-nozzles' },
  { label: 'Combustion Liners',    href: '/parts/combustion-liners' },
  { label: 'Transition Pieces',    href: '/parts/transition-pieces' },
  { label: 'Turbine Discs',        href: '/parts/turbine-discs' },
  { label: 'Turbine Shrouds',      href: '/parts/turbine-shrouds' },
];

const INDUSTRIES = industriesData.map((i) => ({ label: i.name, href: `/industries/${i.slug}` }));

const COMPANY = [
  { label: 'About Us',          href: '/about' },
  { label: 'Quality Assurance', href: '/quality' },
  { label: 'Contact Us',        href: '/contact' },
  { label: 'Terms & Conditions', href: '/terms' },
  { label: 'Privacy Policy',    href: '/privacy' },
];

export default React.memo(function Footer() {
  const { config } = useSiteConfig();
  const phonePrimary = config.contactPhonePrimary || '';
  return (
    <footer className="bg-navy text-silver/80" style={{
    '--color-navy': '#0A1F44',
    '--color-navy-dark': '#061430',
    '--color-silver': '#C0C7D1',
    '--color-orange': '#F97316',
  } as React.CSSProperties}>
      {/* CTA Strip */}
      <div className="bg-orange">
        <div className="max-w-7xl mx-auto px-4 py-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-center sm:text-left">
            <div className="text-white font-bold text-lg">Need a Part Urgently?</div>
            <div className="text-white/85 text-sm">Our team is available 24/7. Get a quote within hours.</div>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 w-full sm:w-auto">
            <Link href="https://mail.google.com/mail/?view=cm&fs=1&to=sales@aeroturbinespare.com" target="_blank" className="inline-flex items-center justify-center gap-2 bg-navy text-white font-semibold px-5 py-2.5 rounded-lg hover:bg-navy-dark transition-colors text-sm flex-1 sm:flex-none">
              Submit Urgent RFQ
            </Link>
          </div>
        </div>
      </div>

      {/* Main footer */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-8 sm:gap-10">
          {/* Brand */}
          <div className="sm:col-span-2 lg:col-span-2 space-y-4">
            <div className="inline-flex items-center justify-center bg-white rounded-2xl p-4 w-fit">
              <AeroLogo variant="white" src="/logo.png" size={64} showText={false} />
            </div>
            <p className="text-sm leading-relaxed text-silver/70">
              Browse gas turbine components by manufacturer, platform, category, or part number. Submit a request for sourcing information.
            </p>
            {/* Contact */}
            <div className="space-y-2 pt-2">
              {phonePrimary && (
                <a href={`tel:+${phonePrimary.replace(/\D/g, '')}`} className="flex items-center gap-2 text-sm hover:text-orange transition-colors">
                  <Phone className="w-4 h-4 text-orange flex-shrink-0" /> {phonePrimary}
                </a>
              )}
              <a href="https://mail.google.com/mail/?view=cm&fs=1&to=sales@aeroturbinespare.com" className="flex items-center gap-2 text-sm hover:text-orange transition-colors" target='_blank'>
                <Mail className="w-4 h-4 text-orange flex-shrink-0" /> sales@aeroturbinespare.com
              </a>
              <div className="flex items-start gap-2 text-sm">
                <MapPin className="w-4 h-4 text-orange flex-shrink-0 mt-0.5" />
                <span>12436 FM 1960 Rd W Unit #1480, <br />Houston, TX 77065, USA</span>
              </div>
            </div>
            {/* Social Media */}
            <div className="pt-4">
              <h3 className="text-white text-xs uppercase tracking-wider font-semibold mb-3">Follow Us</h3>
              <div className="flex items-center gap-3">
                <a href="http://linkedin.com/company/aero-turbine-spare/home/?viewAsMember=true" target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center hover:bg-orange hover:text-white transition-all duration-200 text-silver/70" aria-label="LinkedIn" >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
                </a>
                <a href="https://x.com/AeroTurbinrfce" target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center hover:bg-orange hover:text-white transition-all duration-200 text-silver/70" aria-label="X Twitter">
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                </a>
                <a href="https://www.facebook.com/people/Aeroturbinespare-page/61594827519290" target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center hover:bg-orange hover:text-white transition-all duration-200 text-silver/70" aria-label="Facebook">
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                </a>
                {/* <a href="https://youtube.com/@aeroturbinespare" target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center hover:bg-orange hover:text-white transition-all duration-200 text-silver/70" aria-label="YouTube">
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
                </a> */}
                <a href="https://www.instagram.com/aeroturbinespare" target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center hover:bg-orange hover:text-white transition-all duration-200 text-silver/70" aria-label="Instagram">
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"/></svg>
                </a>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">Quick Links</h3>
            <ul className="space-y-2.5">
              {QUICK_LINKS.map((l,i) => (
                <li key={i}>
                  <Link href={l.href} className="text-sm hover:text-orange transition-colors flex items-center gap-1.5">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Parts by OEM */}
          <div>
            <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">Parts by OEM</h3>
            <ul className="space-y-2.5">
              <li><Link href="/ge-gas-turbine-parts" className="text-sm hover:text-orange transition-colors">GE Parts</Link></li>
              <li><Link href="/ge-frame-7fa-parts" className="text-sm hover:text-orange transition-colors">GE Frame 7FA</Link></li>
              <li><Link href="/ge-frame-6b-parts" className="text-sm hover:text-orange transition-colors">GE Frame 6B</Link></li>
              <li><Link href="/ge-frame-9e-parts" className="text-sm hover:text-orange transition-colors">GE Frame 9E</Link></li>
              <li><Link href="/ge-lm2500-parts" className="text-sm hover:text-orange transition-colors">GE LM2500</Link></li>
              <li><Link href="/ge-lm6000-parts" className="text-sm hover:text-orange transition-colors">GE LM6000</Link></li>
              <li><Link href="/siemens-gas-turbine-parts" className="text-sm hover:text-orange transition-colors">Siemens Parts</Link></li>
              <li><Link href="/siemens-sgt800-parts" className="text-sm hover:text-orange transition-colors">Siemens SGT-800</Link></li>
              <li><Link href="/rolls-royce-turbine-parts" className="text-sm hover:text-orange transition-colors">Rolls-Royce Parts</Link></li>
              <li><Link href="/rolls-royce-rb211-parts" className="text-sm hover:text-orange transition-colors">RR RB211</Link></li>
              <li><Link href="/solar-turbines-parts" className="text-sm hover:text-orange transition-colors">Solar Turbines</Link></li>
            </ul>
          </div>

          {/* Industries */}
          <div>
            <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">Industries</h3>
            <ul className="space-y-2.5">
              {INDUSTRIES.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sm hover:text-orange transition-colors">{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">Company</h3>
            <ul className="space-y-2.5">
              {COMPANY.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sm hover:text-orange transition-colors">{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Popular parts strip */}
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <h3 className="text-white text-xs uppercase tracking-wider font-semibold mb-3">Popular Part Categories</h3>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {POPULAR_PARTS.map((l) => (
              <Link key={l.href} href={l.href} className="text-sm text-silver/60 hover:text-orange transition-colors">
                {l.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-silver/50">
          <div className="flex items-center gap-3">
            <a href="https://linkedin.com/company/aeroturbinespare" target="_blank" rel="noopener noreferrer" className="hover:text-orange transition-colors" aria-label="LinkedIn">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
            </a>
            <a href="https://x.com/aeroturbinespare" target="_blank" rel="noopener noreferrer" className="hover:text-orange transition-colors" aria-label="X Twitter">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
            </a>
            <a href="https://facebook.com/aeroturbinespare" target="_blank" rel="noopener noreferrer" className="hover:text-orange transition-colors" aria-label="Facebook">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
            </a>
            <a href="https://youtube.com/@aeroturbinespare" target="_blank" rel="noopener noreferrer" className="hover:text-orange transition-colors" aria-label="YouTube">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
            </a>
            <a href="https://instagram.com/aeroturbinespare" target="_blank" rel="noopener noreferrer" className="hover:text-orange transition-colors" aria-label="Instagram">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"/></svg>
            </a>
          </div>
          <span>&copy; {new Date().getFullYear()} AeroTurbineSpare. All rights reserved.</span>
          <div className="flex items-center gap-4">
            <Link href="/terms" className="hover:text-orange transition-colors">Terms</Link>
            <Link href="/privacy" className="hover:text-orange transition-colors">Privacy</Link>
            <Link href="/sitemap-html" className="hover:text-orange transition-colors">HTML Sitemap</Link>
            <Link href="/sitemap.xml" className="hover:text-orange transition-colors flex items-center gap-1">
              XML Sitemap <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
});
