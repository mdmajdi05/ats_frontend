'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import toast from 'react-hot-toast';
import { useState } from 'react';
import Link from 'next/link';
import { request } from '@/lib/api-client';
import {
  MapPin, Phone, Mail, Clock,
  MessageSquare, FileText, Wrench, Shield,
  CheckCircle2,
} from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import { BreadcrumbJsonLd, ContactPageJsonLd } from '@/components/seo/JsonLd';
import { useSiteConfig } from '@/hooks/useSiteConfig';

// ─── Schema ──────────────────────────────────────────────────────────────────

const contactSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email'),
  phone: z.string().optional(),
  subject: z.string().min(1, 'Please select a subject'),
  message: z.string().min(20, 'Message must be at least 20 characters'),
});

type ContactFormValues = z.infer<typeof contactSchema>;

// ─── Data ────────────────────────────────────────────────────────────────────

const SUBJECT_OPTIONS = [
  { value: 'general', label: 'General Inquiry' },
  { value: 'rfq', label: 'RFQ / Quote Request' },
  { value: 'technical', label: 'Technical Support' },
  { value: 'quality', label: 'Quality / Certificate Issue' },
  { value: 'other', label: 'Other' },
];

const CONTACT_CARDS = [
  {
    icon: MessageSquare,
    title: 'General Inquiries',
    email: 'contact@aeroturbinespare.com',
    description: 'Company information, partnerships, supplier inquiries, and general questions.',
    response: 'Response within 1 business day',
  },
  {
    icon: FileText,
    title: 'RFQ Submissions',
    email: 'sales@aeroturbinespare.com',
    description: 'Requests for quote, pricing inquiries, and part availability checks.',
    response: '24-hour quote guarantee',
  },
  {
    icon: Shield,
    title: 'Quality Issues',
    email: 'support@aeroturbinespare.com',
    description: 'Certificate requests, non-conformance reports, and quality escalations.',
    response: 'Same-day acknowledgment',
  },
];

// ─── Page ────────────────────────────────────────────────────────────────────

export default function ContactPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const { config } = useSiteConfig();

  const phonePrimary = config.contactPhonePrimary || '';
  const phoneSecondary = config.contactPhoneSecondary || '';
  const phoneWhatsapp = config.chat?.whatsappNumber || '';

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      subject: '',
      message: '',
    },
  });

  const onSubmit = async (data: ContactFormValues) => {
    setIsSubmitting(true);
    try {
      // await request('/contact/submit', {
      //   method: 'POST',
      //   body: JSON.stringify(data),
      // });
      // toast.success('Message sent! We\'ll be in touch within 1 business day.');
      // setSubmitted(true);
      // reset();
      const emailBody = `Name: ${data.name}
       Email: ${data.email}
        Phone: ${data.phone}
        Message:
        ${data.message}`;

      const params = new URLSearchParams({
        view: 'cm',
        fs: '1',
        to: "sales@aeroturbinespare.com",
        su: data.subject,
        body: emailBody,
      });

      const gmailUrl = `https://mail.google.com/mail/?${params.toString()}`;

      // Opens Gmail in a new tab (recommended so users don't lose your site)
      window.open(gmailUrl, '_blank', 'noopener,noreferrer');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to send message. Please try again or call us directly.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      <ContactPageJsonLd />
      <BreadcrumbJsonLd items={[
        { name: 'Home', url: '/' },
        { name: 'Contact Us', url: '/contact' },
      ]} />
      <Header />

      <main className="flex-1">
        {/* ── Hero ──────────────────────────────────────────────────────── */}
        <section className="bg-navy text-white py-16 px-4 2xl:px-[40px]">
          <div className="max-w-4xl mx-auto text-center 2xl:px-[40px]">
            <div className="inline-flex items-center gap-2 text-orange text-sm font-semibold uppercase tracking-wider mb-4 2xl:text-base">
              <span className="w-6 h-px bg-orange" />
              Get in Touch
              <span className="w-6 h-px bg-orange" />
            </div>
            <h1 className="text-4xl sm:text-5xl font-black mb-4 2xl:text-6xl">Contact Us</h1>
            <p className="text-silver/80 text-lg max-w-xl mx-auto 2xl:text-xl">
              Our team of aerospace procurement specialists is ready to help.
              Reach out by phone, email, or the form below.
            </p>
          </div>
        </section>

        {/* ── Contact Cards ─────────────────────────────────────────────── */}
        <section className="bg-bg py-10 px-4 border-b border-silver 2xl:px-[40px]">
          <div className="max-w-5xl mx-auto 2xl:px-[40px]">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {CONTACT_CARDS.map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.title}
                    className="bg-white border border-silver rounded-2xl p-5 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-lg bg-orange/10 flex items-center justify-center">
                        <Icon className="w-5 h-5 text-orange" />
                      </div>
                      <h3 className="font-bold text-text text-sm 2xl:text-base">{card.title}</h3>
                    </div>
                    <p className="text-text-muted text-xs mb-3 leading-relaxed 2xl:text-sm">
                      {card.description}
                    </p>
                    <a
                      href={`https://mail.google.com/mail/?view=cm&fs=1&to=${card.email}`}
                      className="text-orange text-sm font-medium hover:underline block truncate 2xl:text-base"
                      target="_blank"
                    >
                      {card.email}
                    </a>
                    <div className="flex items-center gap-1.5 mt-2 text-xs text-success font-medium 2xl:text-sm">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {card.response}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ── Two-column layout ─────────────────────────────────────────── */}
        <section className="bg-bg py-12 px-4 2xl:px-[40px]">
          <div className="max-w-6xl mx-auto 2xl:px-[40px]">
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">
              {/* ── Left: contact info ─────────────────────────────────── */}
              <div className="lg:col-span-2 space-y-6">
                {/* Address */}
                <div className="bg-white border border-silver rounded-2xl p-6">
                  <h2 className="font-bold text-text mb-4">Office Location</h2>
                  <div className="space-y-4">
                    <div className="flex items-start gap-3 text-sm 2xl:text-base">
                      <MapPin className="w-5 h-5 text-orange flex-shrink-0 mt-0.5" />
                      <div className="text-text-muted">
                        <div className="font-semibold text-text mb-0.5">
                          AeroTurbineSpare, Inc.
                        </div>
                        <span>12436 FM 1960 Rd W Unit #1480, <br />Houston, TX 77065, USA</span>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 text-sm 2xl:text-base">
                      <Phone className="w-5 h-5 text-orange flex-shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <div className="font-semibold text-text mb-0.5">Phone</div>
                        {phonePrimary && (
                          <a
                            href={`tel:+${phonePrimary.replace(/\D/g, '')}`}
                            className="block text-text hover:text-orange transition-colors font-medium"
                          >
                            {phonePrimary}
                          </a>
                        )}
                        {phoneSecondary && (
                          <a
                            href={`tel:+${phoneSecondary.replace(/\D/g, '')}`}
                            className="block text-text hover:text-orange transition-colors font-medium"
                          >
                            {phoneSecondary}
                          </a>
                        )}
                        {phoneWhatsapp && (
                          <a
                            href={`https://wa.me/${phoneWhatsapp.replace(/\D/g, '')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block text-success hover:text-orange transition-colors font-medium"
                          >
                            WhatsApp: {phoneWhatsapp}
                          </a>
                        )}
                        {!phonePrimary && !phoneSecondary && (
                          <span className="text-text-muted">Available via email or the form below</span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-3 text-sm 2xl:text-base">
                      <Mail className="w-5 h-5 text-orange flex-shrink-0" />
                      <a
                        href="https://mail.google.com/mail/?view=cm&fs=1&to=sales@aeroturbinespare.com"
                        className="text-text hover:text-orange transition-colors"
                        target="_blank"
                      >
                        sales@aeroturbinespare.com
                      </a>
                    </div>
                  </div>
                </div>

                {/* Hours */}
                <div className="bg-white border border-silver rounded-2xl p-6">
                  <h2 className="font-bold text-text mb-4 flex items-center gap-2">
                    <Clock className="w-5 h-5 text-orange" />
                    Business Hours
                  </h2>
                  <dl className="space-y-2 text-sm 2xl:text-base">
                    {[
                      { day: 'Mon – Fri', hours: '7:00 AM – 7:00 PM EST' },
                      { day: 'Saturday', hours: '9:00 AM – 3:00 PM EST' },
                      { day: 'Sunday', hours: 'Closed' },
                    ].map((row) => (
                      <div
                        key={row.day}
                        className="flex items-center justify-between border-b border-silver last:border-0 pb-2 last:pb-0"
                      >
                        <dt className="font-medium text-text">{row.day}</dt>
                        <dd className="text-text-muted">{row.hours}</dd>
                      </div>
                    ))}
                  </dl>
                  <div className="mt-4 flex items-center gap-2 text-xs text-success font-semibold 2xl:text-sm">
                    <span className="w-2 h-2 rounded-full bg-success" />
                    AOG Emergency Line: 24/7
                  </div>
                </div>

                {/* AOG Banner */}
                <div className="bg-orange rounded-2xl p-6 text-white">
                  <div className="flex items-center gap-2 mb-2">
                    <Wrench className="w-5 h-5" />
                    <span className="font-bold">Aircraft on Ground?</span>
                  </div>
                  <p className="text-white/85 text-sm mb-4 2xl:text-base">
                    Call our AOG emergency line for immediate response, any hour
                    of the day or night.
                  </p>
                </div>
              </div>

              {/* ── Right: Contact form ────────────────────────────────── */}
              <div className="lg:col-span-3">
                <div className="bg-white border border-silver rounded-2xl p-6 sm:p-8">
                  {submitted ? (
                    <div className="text-center py-10">
                      <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                        <CheckCircle2 className="w-8 h-8 text-green-600" />
                      </div>
                      <h3 className="text-xl font-bold text-text mb-2 2xl:text-2xl">
                        Message Sent!
                      </h3>
                      <p className="text-text-muted text-sm mb-6 2xl:text-base">
                        Thank you for reaching out. Our team will respond within
                        1 business day.
                      </p>
                      <Button
                        variant="outline"
                        onClick={() => setSubmitted(false)}
                      >
                        Send Another Message
                      </Button>
                    </div>
                  ) : (
                    <>
                      <h2 className="text-xl font-bold text-text mb-1 2xl:text-2xl">
                        Send Us a Message
                      </h2>
                      <p className="text-text-muted text-sm mb-6 2xl:text-base">
                        Fill out the form below and we&apos;ll get back to you as
                        quickly as possible.
                      </p>

                      <form
                        onSubmit={handleSubmit(onSubmit)}
                        noValidate
                        className="space-y-4"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <Input
                            label="Full Name"
                            required
                            placeholder="John Smith"
                            error={errors.name?.message}
                            {...register('name')}
                          />
                          <Input
                            label="Email Address"
                            type="email"
                            required
                            placeholder="john@company.com"
                            error={errors.email?.message}
                            {...register('email')}
                          />
                        </div>

                        <Input
                          label="Phone Number"
                          type="tel"
                          placeholder="+968 7187 6991"
                          hint="Optional — for urgent matters"
                          {...register('phone')}
                        />

                        <Select
                          label="Subject"
                          required
                          placeholder="Select a subject..."
                          options={SUBJECT_OPTIONS}
                          error={errors.subject?.message}
                          {...register('subject')}
                        />

                        <div>
                          <label
                            htmlFor="message"
                            className="block text-sm font-medium text-text mb-1.5 2xl:text-base"
                          >
                            Message <span className="text-orange">*</span>
                          </label>
                          <textarea
                            id="message"
                            rows={6}
                            placeholder="How can we help you? Please include any relevant part numbers, NSNs, or CAGE codes..."
                            className={`2xl:text-base w-full border rounded-lg px-3 py-2.5 text-sm text-text bg-white placeholder:text-text-muted/60 focus:outline-none focus:ring-2 focus:ring-orange/40 focus:border-orange transition-colors duration-150 resize-none ${errors.message
                              ? 'border-red-400 focus:ring-red-300'
                              : 'border-silver-dark'
                              }`}
                            {...register('message')}
                          />
                          {errors.message && (
                            <p className="mt-1 text-xs text-red-500 2xl:text-sm">
                              {errors.message.message}
                            </p>
                          )}
                        </div>

                        <Button
                          type="submit"
                          variant="orange"
                          size="lg"
                          loading={isSubmitting}
                          className="w-full"
                        >
                          {isSubmitting ? 'Sending...' : 'Send Message'}
                        </Button>

                        <p className="text-xs text-text-muted text-center 2xl:text-sm">
                          By sending this message, you agree to our{' '}
                          <Link
                            href="/privacy"
                            className="text-orange hover:underline"
                          >
                            Privacy Policy
                          </Link>
                          . We will never share your information with third
                          parties without consent.
                        </p>
                      </form>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Explore internal links ────────────────────────────────────── */}
        <section className="bg-bg py-14 px-4 border-t border-silver 2xl:px-[40px]">
          <div className="max-w-5xl mx-auto 2xl:px-[40px]">
            <h2 className="text-xl font-black text-text text-center mb-6 2xl:text-2xl">Popular Destinations</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-center text-sm font-semibold 2xl:text-base">
              {[
                { href: '/products', label: 'Products' },
                { href: 'https://mail.google.com/mail/?view=cm&fs=1&to=sales@aeroturbinespare.com', label: 'Request a Quote' },
                { href: '/cross-reference', label: 'Cross-Reference' },
                { href: '/quality', label: 'Quality Assurance' },
                { href: '/about', label: 'About Us' },
                { href: '/blog', label: 'Knowledge Base' },
              ].map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className="bg-white border border-silver rounded-xl px-3 py-4 hover:border-orange/40 hover:text-orange hover:shadow-sm transition-all"
                >
                  {l.label}
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
