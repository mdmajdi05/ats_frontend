'use client';

import Link from 'next/link';
import { ArrowUpRight, Mail, MessageCircle, PackageSearch } from 'lucide-react';
import { SITE_EMAIL, SITE_PHONE_WHATSAPP } from '@/lib/constants';

interface QuerySourceCardProps {
  /** Exactly what the visitor typed — never rewritten or normalised. */
  query: string;
  brand?: string;
  /** Full card for zero results, compact strip above matching results. */
  compact?: boolean;
}

/**
 * Shows the visitor's search input as a sourceable part card.
 *
 * It renders whether or not the product range has a match: when parts are found it
 * sits above the results as a quick sourcing option, and when nothing matches
 * it replaces the dead-end empty state.
 */
export default function QuerySourceCard({
  query,
  brand,
  compact = false,
}: QuerySourceCardProps) {
  // Preserve the visitor's exact input, including any surrounding whitespace.
  const text = query;
  if (!text.trim()) return null;

  const subject = `Quotation request for ${text}`;
  const body = [
    'Hello AeroTurbineSpare,',
    '',
    `I would like a quotation for: ${text}`,
    '',
    'Quantity:',
    'Delivery location:',
    'Required by:',
    '',
    'Please confirm availability, condition, documentation and lead time.',
  ].join('\n');

  const quoteHref = `https://mail.google.com/mail/?view=cm&fs=1&to=${SITE_EMAIL}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  const whatsappNumber = SITE_PHONE_WHATSAPP.replace(/\D/g, '');
  const whatsappHref = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    `Hi AeroTurbineSpare, I need a quote for ${text}. Please share availability, condition and lead time.`,
  )}`;

  const label = brand || 'AeroTurbine Sourcing';

  if (compact) {
    return (
      <section
        aria-label="Sourcing option for your search"
        className="mb-5 overflow-hidden rounded-2xl border border-orange/30 bg-white shadow-sm"
      >
        <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-bg">
            <img
              src="/images/part-engine-1.jpg"
              alt={`${text} sourced on request`}
              className="h-full w-full object-cover"
              loading="lazy"
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-extrabold uppercase tracking-[1.2px] text-orange">
              Sourcing option for “{text}”
            </p>
            <h3 className="mt-1 line-clamp-2 break-words whitespace-pre-wrap text-base font-extrabold text-navy">{text}</h3>
            <p className="mt-0.5 text-[11px] text-text-muted">
              {label} · P/N: {text} · Sourced on request
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a
              href={quoteHref}
              target='_blank'
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-navy px-4 py-2 text-[11px] font-bold text-white transition hover:bg-navy-light"
            >
              <Mail className="h-3.5 w-3.5" /> Request a Quote
            </a>
            {whatsappNumber && (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#25d366] px-4 py-2 text-[11px] font-bold text-[#128c4a] transition hover:bg-[#25d366]/10"
              >
                <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
              </a>
            )}
          </div>
        </div>
      </section>
    );
  }

  return (
    <article className="overflow-hidden rounded-2xl border border-silver bg-white shadow-sm">
      <div className="relative h-40 bg-bg">
        <img
          src="/images/part-engine-1.jpg"
          alt={`${text} sourced by AeroTurbineSpare`}
          className="h-full w-full object-cover"
          loading="lazy"
        />
        <span className="absolute left-3 top-3 rounded-full bg-navy/90 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wide text-white">
          {label}
        </span>
      </div>
      <div className="p-5">
        <p className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[1.2px] text-orange">
          <PackageSearch className="h-3.5 w-3.5" /> Sourcing option
        </p>
        <h3 className="mt-2 line-clamp-2 break-words whitespace-pre-wrap text-lg font-extrabold text-navy">{text}</h3>
        <p className="mt-1 text-[11px] text-text-muted">P/N: {text} · Sourced on request</p>
        <p className="mt-3 text-xs leading-relaxed text-text-muted">
          Our sourcing team can check availability, condition, documentation and lead time for this
          reference. Send the details above and we will reply with options.
        </p>
        <span className="mt-3 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700">
          ● Available on request
        </span>
        <div className="mt-5 flex flex-wrap gap-2">
          <a
            href={quoteHref}
            target='_blank'
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-navy px-4 py-2.5 text-xs font-bold text-white transition hover:bg-navy-light"
          >
            <Mail className="h-4 w-4" /> Request a Quote
          </a>
          {whatsappNumber && (
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#25d366] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#1eb857]"
            >
              <MessageCircle className="h-4 w-4" /> WhatsApp
            </a>
          )}
          <Link
            href="https://mail.google.com/mail/?view=cm&fs=1&to=sales@aeroturbinespare.com" target='_blank'
            className="inline-flex items-center justify-center gap-1 rounded-lg border border-silver-dark px-4 py-2.5 text-xs font-bold text-navy transition hover:border-orange/40"
          >
            Open RFQ <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
