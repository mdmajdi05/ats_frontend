'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import {
  ArrowRight,
  Check,
  Clock3,
  Mail,
  MessageCircle,
  PackageSearch,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { SITE_EMAIL, SITE_PHONE_WHATSAPP } from '@/lib/constants';

const POPUP_DELAY_MS = 5000;

function isPrivatePath(pathname: string): boolean {
  return /^\/(?:admin|superadmin|dashboard|api)(?:\/|$)/.test(pathname);
}

/** A premium lead prompt that appears once per document load, five seconds after entry. */
export default function LeadMagnetPopup() {
  const pathname = usePathname();
  const pathnameRef = useRef(pathname);
  const scheduledRef = useRef(false);
  const emailInputRef = useRef<HTMLInputElement>(null);

  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    pathnameRef.current = pathname;
    if (isPrivatePath(pathname)) setOpen(false);
  }, [pathname]);

  useEffect(() => {
    // Client-side navigation keeps this component mounted. The guard means the
    // five-second prompt is scheduled once per page load / refresh only.
    if (scheduledRef.current) return;
    scheduledRef.current = true;

    const timer = window.setTimeout(() => {
      if (!isPrivatePath(pathnameRef.current)) setOpen(true);
    }, POPUP_DELAY_MS);

    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    emailInputRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const whatsappNumber = SITE_PHONE_WHATSAPP.replace(/\D/g, '');
  const requestText = `Hi AeroTurbineSpare, please help me source ${name.trim() ? `${name.trim()} — ` : ''
    }a turbine spare part. Email: ${email || 'not provided'}. Phone: ${phone || 'not provided'}.`;
  const whatsappHref = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(requestText)}`;
  const emailHref = `https://mail.google.com/mail/?view=cm&fs=1&to=${SITE_EMAIL}?su=${encodeURIComponent(
    'Turbine spare parts sourcing request',
  )}&body=${encodeURIComponent(
    `Hello AeroTurbineSpare,\n\nPlease help me source the following part:\n\nName: ${name}\nEmail: ${email}\nPhone: ${phone}\nPart number / description:\nQuantity:\nRequired condition:\nDestination:\n\nThank you.`,
  )}`;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    setError('');

    try {
      const response = await fetch('/api/lead/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'sourcing-help',
          name,
          email,
          phone,
          source: 'lead-magnet-popup',
          message: 'Requested help finding a turbine spare part',
        }),
      });
      if (!response.ok) throw new Error(`Request failed with ${response.status}`);
      setSent(true);
    } catch {
      setError('We could not send that just now. Please email us directly — the link below works.');
    } finally {
      setSending(false);
    }
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-end justify-center bg-[#050B14]/75 p-0 backdrop-blur-[3px] sm:items-center sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) setOpen(false);
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="lead-popup-title"
        aria-describedby="lead-popup-copy"
        className="relative flex max-h-[94vh] w-full max-w-[940px] overflow-hidden rounded-t-[24px] bg-white shadow-[0_30px_100px_rgba(0,0,0,0.45)] sm:rounded-[24px]"
      >
        {/*
          Close button. The image panel is hidden on mobile, so the button always sits on
          a white surface there. It uses dark-on-light colours at every size (the old
          white-on-white mobile style made the icon invisible).
        */}
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close sourcing prompt"
          className="absolute right-3 top-3 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-slate-100 text-slate-600 shadow-sm transition hover:bg-slate-200 hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange sm:h-9 sm:w-9"
        >
          <X className="h-5 w-5 sm:h-4 sm:w-4" strokeWidth={2.5} />
        </button>

        {/* Related imagery panel */}
        <div className="relative hidden min-h-[520px] w-[42%] shrink-0 overflow-hidden bg-navy sm:block">
          <img
            src="/images/categories/hot-gas-path.jpg"
            alt="Gas turbine hot gas path components"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#071225]/30 via-[#071225]/45 to-[#071225]/95" />
          <div className="absolute inset-x-0 bottom-0 p-7 text-white">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[1.2px] text-orange-light backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" /> Sourcing desk
            </span>
            <h2 className="mt-4 text-[26px] font-extrabold leading-[1.1] tracking-tight">
              Looking for a part that is not listed?
            </h2>
            <p className="mt-3 max-w-[320px] text-[13px] leading-relaxed text-white/70">
              Send us the reference you have. We trace OEM, aftermarket and serviceable options,
              then reply with condition, paperwork and lead time.
            </p>
            <div className="mt-5 flex flex-wrap gap-2 text-[10px] font-semibold text-white/75">
              <span className="rounded-full bg-white/10 px-3 py-1.5">OEM & aftermarket</span>
              <span className="rounded-full bg-white/10 px-3 py-1.5">Legacy references</span>
              <span className="rounded-full bg-white/10 px-3 py-1.5">Worldwide supply</span>
            </div>
          </div>
        </div>

        {/* Form panel */}
        <div className="min-w-0 flex-1 overflow-y-auto px-6 pb-7 pt-8 sm:px-8 sm:pb-8 sm:pt-9">
          {sent ? (
            <div className="flex min-h-[360px] flex-col items-center justify-center text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                <Check className="h-8 w-8" />
              </span>
              <h2 id="lead-popup-title" className="mt-5 text-2xl font-extrabold tracking-tight text-navy">
                Request received
              </h2>
              <p id="lead-popup-copy" className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-text-muted">
                Our sourcing desk will review your request and reply to{' '}
                <strong className="text-navy">{email}</strong> with availability, condition options
                and lead time.
              </p>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="mt-6 rounded-xl bg-navy px-6 py-3 text-xs font-bold text-white transition hover:bg-navy-light"
              >
                Continue browsing
              </button>
            </div>
          ) : (
            <>
              {/* pr-10 keeps the label clear of the close button on small screens */}
              <p className="flex items-center gap-2 pr-10 text-[10px] font-extrabold uppercase tracking-[1.3px] text-orange sm:pr-0">
                <Clock3 className="h-3.5 w-3.5" /> Personal sourcing help
              </p>
              <h2 id="lead-popup-title" className="mt-3 text-[27px] font-extrabold leading-[1.12] tracking-tight text-navy sm:text-[30px]">
                Can&apos;t find your part number?
              </h2>
              <p id="lead-popup-copy" className="mt-3 text-[13px] leading-relaxed text-text-muted">
                Give us a few details and a sourcing specialist will check the exact reference for
                you — no generic product-range promise, just a part-by-part answer.
              </p>

              <form onSubmit={handleSubmit} className="mt-6 space-y-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block">
                    <span className="sr-only">Your full name</span>
                    <input
                      type="text"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      placeholder="Your full name"
                      autoComplete="name"
                      className="h-12 w-full rounded-xl border border-silver bg-bg px-4 text-[13px] text-navy outline-none transition placeholder:text-slate-400 focus:border-orange focus:bg-white focus:ring-2 focus:ring-orange/15"
                    />
                  </label>
                  <label className="block">
                    <span className="sr-only">Phone number</span>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(event) => setPhone(event.target.value)}
                      placeholder="Phone / WhatsApp"
                      autoComplete="tel"
                      className="h-12 w-full rounded-xl border border-silver bg-bg px-4 text-[13px] text-navy outline-none transition placeholder:text-slate-400 focus:border-orange focus:bg-white focus:ring-2 focus:ring-orange/15"
                    />
                  </label>
                </div>
                <label className="block">
                  <span className="sr-only">Email address</span>
                  <input
                    ref={emailInputRef}
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="Work email *"
                    required
                    autoComplete="email"
                    className="h-12 w-full rounded-xl border border-silver bg-bg px-4 text-[13px] text-navy outline-none transition placeholder:text-slate-400 focus:border-orange focus:bg-white focus:ring-2 focus:ring-orange/15"
                  />
                </label>

                <button
                  type="submit"
                  disabled={sending}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#E8751A] to-[#D2620D] text-[13px] font-extrabold text-white shadow-lg shadow-orange/20 transition hover:from-[#D2620D] hover:to-[#B85208] disabled:cursor-not-allowed disabled:opacity-65"
                >
                  {sending ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                      Sending request…
                    </>
                  ) : (
                    <>
                      Find my part <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </form>

              {error && (
                <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[11px] text-red-700">
                  {error}
                </p>
              )}

              <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#128c4a] hover:underline"
                >
                  <MessageCircle className="h-3.5 w-3.5" /> Chat on WhatsApp
                </a>
                <a
                  href={emailHref}
                  target="_blank"
                  className="inline-flex items-center gap-1.5 text-[11px] font-bold text-navy hover:text-orange"
                >
                  <Mail className="h-3.5 w-3.5" /> Email the sourcing desk
                </a>
              </div>

              <div className="mt-6 grid gap-2 border-t border-silver pt-5 sm:grid-cols-2">
                <p className="flex items-start gap-2 text-[11px] leading-snug text-text-muted">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  Part number and documentation checked before an offer.
                </p>
                <p className="flex items-start gap-2 text-[11px] leading-snug text-text-muted">
                  <PackageSearch className="mt-0.5 h-4 w-4 shrink-0 text-orange" />
                  Typical reply within one business day.
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}