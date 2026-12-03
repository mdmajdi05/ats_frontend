'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const FAQS = [
  {
    question: 'What paperwork comes with your parts?',
    answer:
      'Documentation varies by part and sourcing option. State the records or certificates you require, and confirm what is available for the specific part before ordering.',
  },
  {
    question: 'How fast can you get me a quote?',
    answer:
      'Response and sourcing timelines depend on the requirement. Include the part number, equipment model, quantity, and needed-by date in your request.',
  },
  {
    question: 'Do you ship outside the US?',
    answer:
      'Provide your destination with the RFQ so shipping options and any applicable export requirements can be reviewed.',
  },
  {
    question: 'What is a CAGE code and why does it matter?',
    answer:
      'A CAGE code identifies an organization in government and defense procurement. It is not, by itself, proof that a supplier manufactured or is authorized to sell a part.',
  },
  {
    question: 'How do you stop counterfeit parts?',
    answer:
      'Ask for the supporting records relevant to the specific part and review them before ordering. A part number or product listing alone does not establish authenticity or airworthiness.',
  },
  {
    question: 'Can you find obsolete or discontinued parts?',
    answer:
      'Submit the part number, equipment model, quantity, and any alternate references. Sourcing depends on the specific requirement and availability.',
  },
];

export default function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section className="py-20 bg-[#F8F9FF]">
      <div className="max-w-7xl mx-auto px-4">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 text-brand text-sm font-semibold uppercase tracking-wider mb-3">
              <span className="w-6 h-px bg-brand" /> FAQ <span className="w-6 h-px bg-brand" />
            </div>
            <h2 className="text-3xl lg:text-4xl font-bold text-text mb-3">
              Frequently Asked Questions
            </h2>
            <p className="text-text-muted">
              Straight answers about sourcing gas turbine parts. No fluff, no jargon.
            </p>
          </div>

          <div className="space-y-3">
            {FAQS.map((faq, i) => {
              const isOpen = openIndex === i;
              return (
                <div
                  key={i}
                  className="bg-white rounded-xl border border-[#E8EDF2] overflow-hidden transition-shadow hover:shadow-sm"
                >
                  <button
                    onClick={() => setOpenIndex(isOpen ? null : i)}
                    className="w-full flex items-center justify-between px-6 py-5 text-left"
                    aria-expanded={isOpen}
                    aria-controls={`faq-answer-${i}`}
                  >
                    <span className="font-semibold text-[#0A1628] text-sm sm:text-base pr-4">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-[#4F46E5] flex-shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  <div
                    id={`faq-answer-${i}`}
                    role="region"
                    className={`overflow-hidden transition-all duration-200 ${
                      isOpen ? 'max-h-96' : 'max-h-0'
                    }`}
                  >
                    <p className="px-6 pb-5 text-sm text-[#4A4A6A]/80 leading-relaxed">
                      {faq.answer}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
