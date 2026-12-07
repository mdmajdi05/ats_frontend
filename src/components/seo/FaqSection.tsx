'use client';

import { useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { Faq } from '@/lib/geo-content';

interface FaqSectionProps {
  faqs: Faq[];
  title?: string;
  id?: string;
}

/**
 * Visible FAQ accordion (one answer open at a time).
 *
 * Every answer is always rendered in the HTML and only collapsed with CSS, so crawlers
 * and AI retrieval systems still read the full text from the initial response.
 * Render the same `faqs` array through <FaqJsonLd /> so markup always matches the page.
 */
export default function FaqSection({
  faqs,
  title = 'Frequently asked questions',
  id = 'faq',
}: FaqSectionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const baseId = useId();

  if (!faqs.length) return null;

  const toggle = (index: number) => setOpenIndex((current) => (current === index ? null : index));

  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="border-t border-silver bg-white">
      <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 md:py-14 lg:px-10">
        <div className="grid gap-8 lg:grid-cols-[1fr_2fr] lg:gap-14">
          {/* Heading */}
          <div className="lg:sticky lg:top-28 lg:self-start">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-orange">
              FAQ
            </p>
            <h2
              id={`${id}-heading`}
              className="mt-2 text-2xl font-extrabold leading-tight text-navy md:text-3xl"
            >
              {title}
            </h2>
            <p className="mt-3 text-sm leading-6 text-text-muted">
              Select a question to see the answer.
            </p>
          </div>

          {/* Accordion */}
          <div className="space-y-3">
            {faqs.map((faq, index) => {
              const isOpen = openIndex === index;
              const buttonId = `${baseId}-q-${index}`;
              const panelId = `${baseId}-a-${index}`;

              return (
                <article
                  key={faq.question}
                  className={`rounded-2xl border transition-all duration-300 ${
                    isOpen
                      ? 'border-orange/40 bg-white shadow-lg'
                      : 'border-silver bg-bg hover:border-orange/30'
                  }`}
                >
                  <h3>
                    <button
                      type="button"
                      id={buttonId}
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => toggle(index)}
                      className="flex w-full items-center justify-between gap-4 rounded-2xl px-5 py-4 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-orange/40"
                    >
                      <span
                        className={`text-sm font-bold leading-snug md:text-base ${
                          isOpen ? 'text-orange' : 'text-navy'
                        }`}
                      >
                        {faq.question}
                      </span>
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-all duration-300 ${
                          isOpen
                            ? 'rotate-180 bg-orange text-white'
                            : 'bg-white text-navy ring-1 ring-silver'
                        }`}
                        aria-hidden="true"
                      >
                        <ChevronDown className="h-4 w-4" />
                      </span>
                    </button>
                  </h3>

                  {/* Always in the DOM; collapsed with a CSS grid-rows transition */}
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                      isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="px-5 pb-5 text-sm leading-7 text-text-muted">{faq.answer}</p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}