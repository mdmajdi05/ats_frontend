import type { Faq } from '@/lib/geo-content';

interface FaqSectionProps {
  faqs: Faq[];
  title?: string;
  id?: string;
}

/**
 * Visible FAQ. Renders every question and answer as plain HTML (no accordion state),
 * so crawlers and AI retrieval systems read the full text from the initial response.
 * Render the same `faqs` array through <FaqJsonLd /> so markup always matches the page.
 */
export default function FaqSection({
  faqs,
  title = 'Frequently asked questions',
  id = 'faq',
}: FaqSectionProps) {
  if (!faqs.length) return null;

  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="border-t border-silver bg-white">
      <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10">
        <h2 id={`${id}-heading`} className="text-xl font-extrabold text-navy">
          {title}
        </h2>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {faqs.map((faq) => (
            <article key={faq.question} className="rounded-2xl border border-silver bg-bg p-5">
              <h3 className="text-sm font-bold text-navy">{faq.question}</h3>
              <p className="mt-2 text-sm leading-6 text-text-muted">{faq.answer}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
