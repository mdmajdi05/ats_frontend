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
  Phone,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { SITE_EMAIL, SITE_PHONE_WHATSAPP } from '@/lib/constants';

const POPUP_DELAY_MS = 5000;

const INPUT_CLASS =
  'h-12 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-11 pr-4 text-[13px] text-navy outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-orange focus:bg-white focus:ring-4 focus:ring-orange/10';
const ICON_CLASS =
  'pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-orange';

function isPrivatePath(pathname: string): boolean {
  return /^\/(?:admin|superadmin|dashboard|api)(?:\/|$)/.test(pathname);
}

/** A light lead prompt that appears once per document load, five seconds after entry. */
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
      className="fixed inset-0 z-[9999] flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-sm sm:items-center sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) setOpen(false);
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="lead-popup-title"
        aria-describedby="lead-popup-copy"
        className="relative w-full max-w-[480px] overflow-hidden overflow-y-auto rounded-t-[28px] bg-white shadow-[0_30px_90px_-20px_rgba(10,22,40,0.35)] ring-1 ring-slate-900/5 max-h-[94vh] sm:rounded-[28px]"
      >
        {/* Soft orange wash behind the header: the one decorative moment */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-orange/[0.12] via-orange/[0.04] to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-orange/15 blur-3xl"
        />

        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close sourcing prompt"
          className="absolute right-3 top-3 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white/90 text-slate-600 shadow-sm backdrop-blur transition hover:bg-slate-100 hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange sm:h-9 sm:w-9"
        >
          <X className="h-5 w-5 sm:h-4 sm:w-4" strokeWidth={2.5} />
        </button>

        <div className="relative px-6 pb-6 pt-8 sm:px-8 sm:pt-10">
          {sent ? (
            <div className="flex min-h-[340px] flex-col items-center justify-center text-center">
              <span className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 ring-8 ring-emerald-50/60">
                <Check className="h-9 w-9" strokeWidth={2.5} />
              </span>
              <h2 id="lead-popup-title" className="mt-6 text-2xl font-extrabold tracking-tight text-navy">
                Request received
              </h2>
              <p id="lead-popup-copy" className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-text-muted">
                Our sourcing desk will review your request and reply to{' '}
                <strong className="break-all text-navy">{email}</strong> with availability,
                condition options and lead time.
              </p>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="mt-7 rounded-xl bg-navy px-7 py-3 text-xs font-bold text-white shadow-lg shadow-navy/20 transition hover:bg-navy-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange focus-visible:ring-offset-2"
              >
                Continue browsing
              </button>
            </div>
          ) : (
            <>
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#F28A33] to-[#D2620D] text-white shadow-lg shadow-orange/30 ring-4 ring-white">
                <PackageSearch className="h-7 w-7" />
              </span>

              <h2
                id="lead-popup-title"
                className="mt-5 pr-8 text-[28px] font-extrabold leading-[1.1] tracking-tight text-navy sm:text-[30px]"
              >
                Can&apos;t find your part number?
              </h2>
              <p id="lead-popup-copy" className="mt-3 text-[13px] leading-relaxed text-text-muted">
                Give us a few details and a sourcing specialist will check the exact reference for
                you, with a part-by-part answer on condition, paperwork and lead time.
              </p>

              <p className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-orange/20 bg-orange/[0.07] px-3 py-1.5 text-[11px] font-semibold text-orange">
                <Clock3 className="h-3.5 w-3.5" />
                Typical reply within one business day
              </p>

              <form onSubmit={handleSubmit} className="mt-6 space-y-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="group relative block">
                    <span className="sr-only">Your full name</span>
                    <User className={ICON_CLASS} />
                    <input
                      type="text"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      placeholder="Your full name"
                      autoComplete="name"
                      className={INPUT_CLASS}
                    />
                  </label>
                  <label className="group relative block">
                    <span className="sr-only">Phone number</span>
                    <Phone className={ICON_CLASS} />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(event) => setPhone(event.target.value)}
                      placeholder="Phone / WhatsApp"
                      autoComplete="tel"
                      className={INPUT_CLASS}
                    />
                  </label>
                </div>
                <label className="group relative block">
                  <span className="sr-only">Email address</span>
                  <Mail className={ICON_CLASS} />
                  <input
                    ref={emailInputRef}
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="Work email *"
                    required
                    autoComplete="email"
                    className={INPUT_CLASS}
                  />
                </label>

                <button
                  type="submit"
                  disabled={sending}
                  className="group flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#F28A33] to-[#D2620D] text-[13px] font-extrabold text-white shadow-lg shadow-orange/30 transition hover:shadow-xl hover:shadow-orange/40 hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-65"
                >
                  {sending ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                      Sending request…
                    </>
                  ) : (
                    <>
                      Find my part
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </>
                  )}
                </button>
              </form>

              {error && (
                <p role="alert" className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[11px] text-red-700">
                  {error}
                </p>
              )}

              <div className="my-5 flex items-center gap-3 text-[11px] text-slate-400">
                <span className="h-px flex-1 bg-slate-200" />
                or reach us directly
                <span className="h-px flex-1 bg-slate-200" />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 text-[12px] font-bold text-[#128c4a] transition hover:border-emerald-300 hover:bg-emerald-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                >
                  <MessageCircle className="h-4 w-4" /> Chat on WhatsApp
                </a>
                <a
                  href={emailHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white text-[12px] font-bold text-navy transition hover:border-orange/50 hover:text-orange focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange"
                >
                  <Mail className="h-4 w-4" /> Email the sourcing desk
                </a>
              </div>
            </>
          )}
        </div>

        {!sent && (
          <div className="relative flex items-start gap-2 border-t border-slate-100 bg-slate-50/80 px-6 py-4 sm:px-8">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            <p className="text-[11px] leading-snug text-text-muted">
              Part number and documentation are checked before any offer is made.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}