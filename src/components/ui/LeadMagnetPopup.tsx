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

/* Mobile: 40px tall, 16px text (stops iOS zooming into the field), tighter icon inset.
   sm and up: the original 48px / 13px look. Light surface by default, navy in dark mode. */
const INPUT_CLASS =
  'h-10 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-base text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-400 focus:border-brand focus:bg-white focus:ring-4 focus:ring-brand/20 ' +
  'dark:border-white/15 dark:bg-white/5 dark:text-white dark:hover:border-white/30 dark:focus:border-orange dark:focus:bg-white/10 dark:focus:ring-orange/20 ' +
  'sm:h-12 sm:rounded-xl sm:pl-11 sm:pr-4 sm:text-[13px] min-[2560px]:h-14 min-[2560px]:pl-12 min-[2560px]:text-[15px]';
const ICON_CLASS =
  'pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-brand dark:group-focus-within:text-orange sm:left-4';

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
    // Skip auto-focus on touch screens: it pops the keyboard and hides most of the sheet.
    if (window.matchMedia('(min-width: 640px)').matches) emailInputRef.current?.focus();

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
  const emailHref = `https://mail.google.com/mail/?view=cm&fs=1&to=${SITE_EMAIL}&su=${encodeURIComponent(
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
      className="fixed inset-0 z-[9999] flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-sm sm:items-center sm:p-5 dark:bg-slate-900/60 min-[2560px]:p-16"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) setOpen(false);
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="lead-popup-title"
        aria-describedby="lead-popup-copy"
        className="relative max-h-[88vh] w-full max-w-[480px] overflow-hidden overflow-y-auto rounded-t-2xl bg-white shadow-[0_30px_90px_-20px_rgba(15,23,42,0.35)] ring-1 ring-slate-200 dark:bg-navy dark:shadow-[0_30px_90px_-20px_rgba(0,0,0,0.6)] dark:ring-white/10 sm:max-h-[94vh] sm:rounded-[28px] min-[2560px]:max-w-[640px]"
      >
        {/* Soft brand wash behind the header: the one decorative moment */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-brand/[0.10] via-brand/[0.04] to-transparent dark:from-orange/[0.18] dark:via-orange/[0.06] sm:h-48"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-20 hidden h-56 w-56 rounded-full bg-brand/15 blur-3xl dark:bg-orange/20 sm:block"
        />

        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close sourcing prompt"
          className="absolute right-2.5 top-2.5 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-slate-100 text-slate-600 shadow-sm backdrop-blur transition hover:bg-slate-200 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand dark:border-white/15 dark:bg-white/10 dark:text-white dark:hover:bg-white/20 dark:hover:text-white dark:focus-visible:ring-orange sm:right-3 sm:top-3 min-[2560px]:right-6 min-[2560px]:top-6"
        >
          <X className="h-4 w-4" strokeWidth={2.5} />
        </button>

        <div className="relative px-4 pb-4 pt-5 sm:px-8 sm:pb-6 sm:pt-10 min-[2560px]:px-16 min-[2560px]:pb-10 min-[2560px]:pt-14">
          {sent ? (
            <div className="flex min-h-[220px] flex-col items-center justify-center text-center sm:min-h-[340px]">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 ring-4 ring-emerald-50 dark:bg-emerald-500/15 dark:text-emerald-400 dark:ring-emerald-500/10 sm:h-20 sm:w-20 sm:ring-8">
                <Check className="h-7 w-7 sm:h-9 sm:w-9" strokeWidth={2.5} />
              </span>
              <h2
                id="lead-popup-title"
                className="mt-4 text-xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:mt-6 sm:text-2xl"
              >
                Request received
              </h2>
              <p
                id="lead-popup-copy"
                className="mx-auto mt-2 max-w-sm text-xs leading-relaxed text-slate-600 dark:text-slate-300 sm:mt-3 sm:text-sm"
              >
                Our sourcing desk will review your request and reply to{' '}
                <strong className="break-all text-slate-900 dark:text-white">{email}</strong> with
                availability, condition options and lead time.
              </p>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="mt-5 rounded-lg bg-gradient-to-r from-brand-light to-brand-dark px-6 py-2.5 text-xs font-bold text-white shadow-lg shadow-brand/30 transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-navy sm:mt-7 sm:rounded-xl sm:px-7 sm:py-3"
              >
                Continue browsing
              </button>
            </div>
          ) : (
            <>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-light to-brand-dark text-white shadow-lg shadow-brand/30 ring-2 ring-white dark:ring-navy sm:h-14 sm:w-14 sm:rounded-2xl sm:ring-4">
                <PackageSearch className="h-5 w-5 sm:h-7 sm:w-7" />
              </span>

              <h2
                id="lead-popup-title"
                className="mt-3 pr-10 text-xl font-extrabold leading-tight tracking-tight text-slate-900 dark:text-white sm:mt-5 sm:pr-8 sm:text-[30px] sm:leading-[1.1]"
              >
                Can&apos;t find your part number?
              </h2>
              <p
                id="lead-popup-copy"
                className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300 sm:mt-3 sm:text-[13px]"
              >
                Give us a few details and a sourcing specialist will check the exact reference for
                you, with a part-by-part answer on condition, paperwork and lead time.
              </p>

              {/* Hidden on phones to keep the sheet short */}
              <p className="mt-4 hidden items-center gap-1.5 rounded-full border border-brand/25 bg-brand/10 px-3 py-1.5 text-[11px] font-semibold text-brand-dark dark:border-orange/30 dark:bg-orange/10 dark:text-indigo-300 sm:inline-flex">
                <Clock3 className="h-3.5 w-3.5" />
                Typical reply within one business day
              </p>

              <form onSubmit={handleSubmit} className="mt-4 space-y-2 sm:mt-6 sm:space-y-3">
                <div className="grid gap-2 sm:grid-cols-2 sm:gap-3">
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
                  className="group flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-brand-light to-brand-dark text-[13px] font-extrabold text-white shadow-lg shadow-brand/30 transition hover:shadow-xl hover:shadow-brand/40 hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-white disabled:cursor-not-allowed disabled:opacity-65 dark:focus-visible:ring-offset-navy sm:h-12 sm:rounded-xl min-[2560px]:h-14 min-[2560px]:text-[15px]"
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
                <p
                  role="alert"
                  className="mt-2 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-[11px] text-red-700 dark:border-red-400/30 dark:bg-red-500/10 dark:text-red-200 sm:mt-3"
                >
                  {error}
                </p>
              )}

              <div className="my-3 flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400 sm:my-5">
                <span className="h-px flex-1 bg-slate-200 dark:bg-white/15" />
                or reach us directly
                <span className="h-px flex-1 bg-slate-200 dark:bg-white/15" />
              </div>

              {/* Two short buttons side by side on phones */}
              <div className="grid grid-cols-2 gap-2 sm:gap-3">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 text-[12px] font-bold text-emerald-700 transition hover:border-emerald-400 hover:bg-emerald-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:border-emerald-400/30 dark:bg-emerald-500/10 dark:text-emerald-300 dark:hover:border-emerald-400/50 dark:hover:bg-emerald-500/20 sm:h-11 sm:gap-2 sm:rounded-xl min-[2560px]:h-12 min-[2560px]:text-[14px]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span className="sm:hidden">WhatsApp</span>
                  <span className="hidden sm:inline">Chat on WhatsApp</span>
                </a>
                <a
                  href={emailHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white text-[12px] font-bold text-slate-800 transition hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand dark:border-white/15 dark:bg-white/5 dark:text-white dark:hover:border-orange/60 dark:hover:text-indigo-300 dark:focus-visible:ring-orange sm:h-11 sm:gap-2 sm:rounded-xl min-[2560px]:h-12 min-[2560px]:text-[14px]"
                >
                  <Mail className="h-4 w-4" />
                  <span className="sm:hidden">Email us</span>
                  <span className="hidden sm:inline">Email the sourcing desk</span>
                </a>
              </div>
            </>
          )}
        </div>

        {!sent && (
          <div className="relative flex items-start gap-2 border-t border-slate-200 bg-slate-50 px-4 py-2.5 dark:border-white/10 dark:bg-black/20 sm:px-8 sm:py-4 min-[2560px]:px-16 min-[2560px]:py-5">
            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400 sm:h-4 sm:w-4" />
            <p className="text-[10px] leading-snug text-slate-600 dark:text-slate-300 sm:text-[11px]">
              Part number and documentation are checked before any offer is made.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}