'use client';

import { useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  X,
  Send,
  ChevronLeft,
  MessageCircle,
  Mail,
  Phone,
  User,
  Package,
  Loader2,
  Clock,
  ShieldCheck,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';
import toast from 'react-hot-toast';

type Mode = 'closed' | 'center' | 'side';

const EMPTY_FORM = { name: '', email: '', phone: '', message: '' };

/* ───────────────────────── Floating-label field ───────────────────────── */

interface FieldProps {
  id: string;
  label: string;
  icon: LucideIcon;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  type?: string;
  required?: boolean;
  multiline?: boolean;
}

function Field({ id, label, icon: Icon, value, onChange, type = 'text', required, multiline }: FieldProps) {
  const base =
    'peer w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 text-sm text-slate-900 placeholder-transparent shadow-sm ' +
    'transition-all duration-200 hover:border-slate-300 ' +
    'focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/15';

  return (
    <div className="relative">
      {multiline ? (
        <textarea
          id={id}
          name={id}
          rows={3}
          value={value}
          onChange={onChange}
          placeholder=" "
          className={`${base} resize-none pb-2 pt-6`}
        />
      ) : (
        <input
          id={id}
          name={id}
          type={type}
          value={value}
          onChange={onChange}
          placeholder=" "
          required={required}
          className={`${base} pb-2 pt-5`}
        />
      )}
      <label
        htmlFor={id}
        className="pointer-events-none absolute left-10 top-1.5 text-[10px] font-medium uppercase tracking-wider text-slate-500 transition-all duration-200
          peer-placeholder-shown:top-[15px] peer-placeholder-shown:text-xs peer-placeholder-shown:normal-case peer-placeholder-shown:tracking-normal
          peer-focus:top-1.5 peer-focus:text-[10px] peer-focus:uppercase peer-focus:tracking-wider peer-focus:text-indigo-600"
      >
        {label}
        {required && <span className="text-fuchsia-500"> *</span>}
      </label>
      <Icon className="pointer-events-none absolute left-3.5 top-[15px] h-4 w-4 text-slate-400 transition-colors duration-200 peer-focus:text-indigo-600" />
    </div>
  );
}

/* ───────────────────────── Animated background ───────────────────────── */

function PanelBackground() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <motion.div
        className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-indigo-200/60 blur-3xl"
        animate={{ x: [0, 30, 0], y: [0, 20, 0], scale: [1, 1.15, 1] }}
        transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute -bottom-28 -right-20 h-72 w-72 rounded-full bg-fuchsia-200/50 blur-3xl"
        animate={{ x: [0, -30, 0], y: [0, -20, 0], scale: [1, 1.2, 1] }}
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute right-1/4 top-1/3 h-40 w-40 rounded-full bg-sky-200/50 blur-3xl"
        animate={{ scale: [1, 1.3, 1], opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
      />
      <div className="absolute inset-0 opacity-[0.05] [background-image:linear-gradient(#0f172a_1px,transparent_1px),linear-gradient(90deg,#0f172a_1px,transparent_1px)] [background-size:32px_32px] [mask-image:radial-gradient(ellipse_at_top,black,transparent_75%)]" />
    </div>
  );
}

/* ───────────────────────── Main component ───────────────────────── */

export default function QuickContactDrawer() {
  const [mode, setMode] = useState<Mode>('closed');
  const [form, setForm] = useState(EMPTY_FORM);
  const [sending, setSending] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const lastActionRef = useRef(Date.now());
  const manuallyOpenedRef = useRef(false);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Auto-open after 1 min (only if the visitor never opened it manually)
  useEffect(() => {
    const timer = setTimeout(() => {
      if (manuallyOpenedRef.current) return;
      setMode((m) => (m === 'closed' ? 'center' : m));
      lastActionRef.current = Date.now();
    }, 60000);
    return () => clearTimeout(timer);
  }, []);

  // Inactivity close (10 min) — works for both modes
  useEffect(() => {
    if (mode === 'closed') return;
    const check = () => {
      if (Date.now() - lastActionRef.current > 600000) setMode('closed');
    };
    const interval = setInterval(check, 30000);
    return () => clearInterval(interval);
  }, [mode]);

  // Escape to close + lock page scroll while open
  useEffect(() => {
    if (mode === 'closed') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMode('closed');
    };
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [mode]);

  // Clean up the post-submit timer on unmount
  useEffect(() => () => { if (closeTimerRef.current) clearTimeout(closeTimerRef.current); }, []);

  const resetInactivity = () => { lastActionRef.current = Date.now(); };

  const handleChange =
    (field: keyof typeof EMPTY_FORM) =>
      (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        resetInactivity();
        setForm((f) => ({ ...f, [field]: e.target.value }));
      };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) {
      toast.error('Name and Email are required');
      return;
    }
    const messageData = {
      name: form.name,
      email: form.email,
      phone: form.phone,
      message: form.message
    };

    const subject = encodeURIComponent(`New Inquiry from ${messageData.name}`);

    const body = encodeURIComponent(
      `Name: ${messageData.name}\n` +
      `Email: ${messageData.email}\n` +
      `Phone: ${messageData.phone}\n\n` +
      `Message:\n${messageData.message}`
    );

    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=sales@aeroturbinespare.com&su=${subject}&body=${body}`;

    // Opens Gmail in a new tab

    window.open(gmailUrl, '_blank', 'noopener,noreferrer');
   

    // setSending(true);
    // try {
    //   await fetch('/api/lead/submit', {
    //     method: 'POST',
    //     headers: { 'Content-Type': 'application/json' },
    //     body: JSON.stringify({
    //       type: 'quick-contact',
    //       name: form.name,
    //       email: form.email,
    //       phone: form.phone,
    //       message: form.message || 'Quick contact inquiry',
    //       source: mode === 'center' ? 'quick-contact-auto' : 'quick-contact-manual',
    //     }),
    //   });
    // } catch {}
    setSending(false);
    // setSubmitted(true);
    // toast.success('Message sent. Our team will review your inquiry.');
    closeTimerRef.current = setTimeout(() => {
      setMode('closed');
      setSubmitted(false);
      setForm(EMPTY_FORM);
    }, 3000);
  };

  const handleClose = () => setMode('closed');

  const openManual = () => {
    manuallyOpenedRef.current = true;
    setMode('side');
    resetInactivity();
    setSubmitted(false);
  };

  /* ── Shared inner content ── */

  const header = (
    <div className="relative flex items-center justify-between border-b border-slate-200 bg-white/70 px-5 py-4 backdrop-blur-sm">
      <div className="flex items-center gap-3">
        <div className="relative">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 shadow-lg shadow-indigo-500/30">
            <MessageCircle className="h-5 w-5 text-white" />
          </div>
          <span className="absolute -right-0.5 -top-0.5 flex h-3 w-3">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-3 w-3 rounded-full border-2 border-white bg-emerald-500" />
          </span>
        </div>
        <div>
          <div className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
            Quick Contact
            <Sparkles className="h-3.5 w-3.5 text-amber-500" />
          </div>
          <div className="text-[11px] font-medium text-slate-500">We respond within 24 hours</div>
        </div>
      </div>
      <button
        onClick={handleClose}
        className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-sm transition-all hover:rotate-90 hover:bg-slate-100 hover:text-slate-900"
        aria-label="Close"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );

  const formContent = submitted ? (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="py-8 text-center"
    >
      <div className="relative mx-auto mb-6 h-24 w-24">
        <div className="absolute inset-0 rounded-full bg-emerald-300/40 blur-xl" />
        <motion.svg viewBox="0 0 52 52" className="relative h-24 w-24">
          <motion.circle
            cx="26" cy="26" r="24" fill="none" stroke="#10b981" strokeWidth="2"
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6 }}
          />
          <motion.path
            d="M15 27 l8 8 l14 -16" fill="none" stroke="#10b981" strokeWidth="3"
            strokeLinecap="round" strokeLinejoin="round"
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.5, duration: 0.4 }}
          />
        </motion.svg>
      </div>
      <p className="mb-1 text-xl font-bold text-slate-900">Thank You!</p>
      <p className="mx-auto mb-6 max-w-[260px] text-sm leading-relaxed text-slate-600">
        We have received your message. Our team will review your inquiry.
      </p>
      <p className="text-xs text-slate-500">Our team will reach out to you shortly.</p>
      <div className="mx-auto mt-6 h-1 w-32 overflow-hidden rounded-full bg-slate-200">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-sky-400"
          initial={{ width: '100%' }}
          animate={{ width: '0%' }}
          transition={{ duration: 3, ease: 'linear' }}
        />
      </div>
    </motion.div>
  ) : (
    <div>
      <h3 className="mb-1.5 text-2xl font-bold leading-tight text-slate-900">
        Need a part{' '}
        <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 bg-clip-text text-transparent">
          urgently?
        </span>
      </h3>
      <p className="mb-6 text-xs leading-relaxed text-slate-600">
        Drop your details and we&apos;ll call you back.
      </p>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field id="name" label="Your Name" icon={User} value={form.name} onChange={handleChange('name')} required />
          <Field id="phone" label="Phone" icon={Phone} type="tel" value={form.phone} onChange={handleChange('phone')} />
        </div>
        <Field id="email" label="Email Address" icon={Mail} type="email" value={form.email} onChange={handleChange('email')} required />
        <Field id="message" label="Part number or details" icon={Package} value={form.message} onChange={handleChange('message')} multiline />

        <motion.button
          type="submit"
          disabled={sending}
          whileHover={{ scale: 1.015 }}
          whileTap={{ scale: 0.98 }}
          className="group relative w-full overflow-hidden rounded-xl bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 transition-shadow hover:shadow-xl hover:shadow-indigo-500/40 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
          <span className="relative flex items-center justify-center gap-2">
            {sending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Sending...
              </>
            ) : (
              <>
                Send Message
                <Send className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </>
            )}
          </span>
        </motion.button>
      </form>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-slate-200 pt-4 text-[11px] text-slate-500">
        <span className="flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5 text-indigo-500" /> 24h response
        </span>
        <span className="flex items-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" /> Private &amp; secure
        </span>
        <a
          href="https://mail.google.com/mail/?view=cm&fs=1&to=sales@aeroturbinespare.com"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 transition-colors hover:text-slate-900"
        >
          <Mail className="h-3.5 w-3.5 text-sky-500" /> Email us
        </a>
      </div>
    </div>
  );

  return (
    <>
      {/* Tab trigger — always visible */}
      <div className="fixed right-0 top-1/2 z-[9997] -translate-y-1/2">
        <motion.button
          onClick={openManual}
          initial={{ x: 60, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.6, type: 'spring', damping: 20 }}
          whileHover={{ x: -4 }}
          aria-label="Quick Contact"
          className="group relative flex flex-col items-center gap-3 rounded-l-2xl bg-gradient-to-b from-indigo-500 via-violet-600 to-fuchsia-600 px-2.5 py-5 text-white shadow-[0_8px_30px_rgba(99,102,241,0.45)] ring-1 ring-white/20"
        >
          <span className="relative flex h-6 w-6 items-center justify-center">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white/40" />
            <MessageCircle className="relative h-4 w-4" />
          </span>
          <span className="text-[10px] font-semibold uppercase tracking-[0.25em] [writing-mode:vertical-rl]">
            Quick Contact
          </span>
          <ChevronLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
        </motion.button>
      </div>

      <AnimatePresence>
        {mode !== 'closed' && (
          <motion.div
            key="quick-contact-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={handleClose}
            className={`fixed inset-0 z-[9999] flex bg-slate-900/30 backdrop-blur-sm ${mode === 'center' ? 'items-center justify-center p-4' : 'justify-end'
              }`}
          >
            {mode === 'center' ? (
              /* Auto-open: centered popup with gradient border */
              <motion.div
                key="center"
                initial={{ opacity: 0, scale: 0.92, y: 24 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 12 }}
                transition={{ type: 'spring', damping: 26, stiffness: 300 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md rounded-3xl bg-gradient-to-br from-indigo-300 via-slate-200 to-fuchsia-300 p-px shadow-[0_25px_80px_-10px_rgba(79,70,229,0.35)]"
              >
                <div className="relative flex max-h-[calc(100dvh-2rem)] flex-col overflow-hidden rounded-[calc(1.5rem-1px)] bg-white">
                  <PanelBackground />
                  {header}
                  <div className="relative flex-1 overflow-y-auto px-6 py-6">{formContent}</div>
                </div>
              </motion.div>
            ) : (
              /* Manual: side drawer */
              <motion.div
                key="side"
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', damping: 32, stiffness: 300 }}
                onClick={(e) => e.stopPropagation()}
                className="relative flex h-full w-full max-w-sm flex-col overflow-hidden border-l border-slate-200 bg-white shadow-[-20px_0_60px_-10px_rgba(79,70,229,0.25)]"
              >
                <div className="absolute inset-y-0 left-0 w-px bg-gradient-to-b from-transparent via-indigo-400/70 to-transparent" />
                <PanelBackground />
                {header}
                <div className="relative flex-1 overflow-y-auto px-6 py-6">{formContent}</div>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}