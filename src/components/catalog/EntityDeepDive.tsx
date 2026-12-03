import Link from 'next/link';
import type { EntityProfile, ProfileFaq } from '@/lib/entity-profile';

interface EntityDeepDiveProps {
  profile: EntityProfile;
  entityName: string;
  kind: 'category' | 'brand';
}

const QUOTE_MAILTO = (entityName: string) =>
  `https://mail.google.com/mail/?view=cm&fs=1&to=sales@aeroturbinespare.com&su=${encodeURIComponent(
    `${entityName} parts quote request`,
  )}&body=${encodeURIComponent(
    `Hi AeroTurbineSpare,\n\nI need a quote for ${entityName} parts:\n\nPart Number:\nEquipment Model:\nQuantity:\nCondition Required:\n\nThank you.`,
  )}`;

function safeJson(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

function FaqSchema({ faqs }: { faqs: ProfileFaq[] }) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: { '@type': 'Answer', text: faq.answer },
    })),
  };
  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJson(schema) }} />
  );
}

function StatCards({ profile, tone }: { profile: EntityProfile; tone: 'light' | 'dark' }) {
  return (
    <dl className="grid grid-cols-2 gap-3 sm:gap-4">
      {profile.stats.map((stat) => (
        <div
          key={stat.label}
          className={
            tone === 'dark'
              ? 'rounded-xl border border-white/15 bg-white/5 px-4 py-4'
              : 'rounded-xl border border-silver bg-white px-4 py-4'
          }
        >
          <dt
            className={
              tone === 'dark'
                ? 'text-[10px] font-bold uppercase tracking-[0.12em] text-white/55'
                : 'text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500'
            }
          >
            {stat.label}
          </dt>
          <dd
            className={
              tone === 'dark'
                ? 'mt-1 text-2xl font-extrabold leading-none text-white'
                : 'mt-1 text-2xl font-extrabold leading-none text-navy'
            }
          >
            {stat.value}
          </dd>
          <p
            className={
              tone === 'dark'
                ? 'mt-1.5 text-[11px] leading-snug text-white/55'
                : 'mt-1.5 text-[11px] leading-snug text-text-muted'
            }
          >
            {stat.note}
          </p>
        </div>
      ))}
    </dl>
  );
}

function RangeBars({ profile }: { profile: EntityProfile }) {
  if (profile.ranges.length === 0) return null;
  const max = Math.max(...profile.ranges.map((range) => range.count), 1);

  return (
    <ul className="space-y-2.5">
      {profile.ranges.map((range) => (
        <li key={range.label} className="flex items-center gap-3">
          <span className="w-14 shrink-0 font-mono text-[11px] font-bold text-navy">
            {range.label}
          </span>
          <span className="h-2 flex-1 overflow-hidden rounded-full bg-silver/70">
            <span
              className="block h-full rounded-full bg-orange/80"
              style={{ width: `${Math.max(8, Math.round((range.count / max) * 100))}%` }}
            />
          </span>
          <span className="w-10 shrink-0 text-right text-[11px] font-semibold text-text-muted">
            {range.count}
          </span>
        </li>
      ))}
    </ul>
  );
}

function RangeChips({ profile }: { profile: EntityProfile }) {
  if (profile.ranges.length === 0) return null;
  return (
    <ul className="flex flex-wrap gap-2">
      {profile.ranges.map((range) => (
        <li
          key={range.label}
          className="inline-flex items-center gap-2 rounded-full border border-silver bg-white px-3 py-1.5"
        >
          <span className="font-mono text-[11px] font-bold text-navy">{range.label}</span>
          <span className="text-[10px] font-semibold text-slate-400">{range.count}</span>
        </li>
      ))}
    </ul>
  );
}

function FaqGrid({ faqs }: { faqs: ProfileFaq[] }) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {faqs.map((faq) => (
        <div key={faq.question} className="rounded-xl border border-silver bg-white p-5">
          <h3 className="text-sm font-extrabold text-navy">{faq.question}</h3>
          <p className="mt-2 text-[13px] leading-relaxed text-text-muted">{faq.answer}</p>
        </div>
      ))}
    </div>
  );
}

function FaqAccordion({ faqs }: { faqs: ProfileFaq[] }) {
  return (
    <div className="divide-y divide-silver overflow-hidden rounded-xl border border-silver bg-white">
      {faqs.map((faq) => (
        <details key={faq.question} className="group px-5 py-4">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-extrabold text-navy">
            {faq.question}
            <span
              aria-hidden="true"
              className="text-lg leading-none text-orange transition-transform group-open:rotate-45"
            >
              +
            </span>
          </summary>
          <p className="mt-3 text-[13px] leading-relaxed text-text-muted">{faq.answer}</p>
        </details>
      ))}
    </div>
  );
}

function FaqNumbered({ faqs }: { faqs: ProfileFaq[] }) {
  return (
    <ol className="grid gap-4 md:grid-cols-2">
      {faqs.map((faq, index) => (
        <li key={faq.question} className="flex gap-4 rounded-xl border border-silver bg-bg p-5">
          <span className="text-2xl font-extrabold leading-none text-orange/40">
            {String(index + 1).padStart(2, '0')}
          </span>
          <span>
            <h3 className="text-sm font-extrabold text-navy">{faq.question}</h3>
            <p className="mt-2 text-[13px] leading-relaxed text-text-muted">{faq.answer}</p>
          </span>
        </li>
      ))}
    </ol>
  );
}

/**
 * Unique, data-driven deep-dive block for category and brand pages.
 *
 * Layout variant is chosen from the entity slug (stable across builds), so
 * neighbouring categories/brands render visibly different section structures
 * while still sharing the same design system.
 */
export default function EntityDeepDive({ profile, entityName, kind }: EntityDeepDiveProps) {
  const mailto = QUOTE_MAILTO(entityName);
  const label = kind === 'category' ? 'category' : 'brand';

  /* ── Variant 0: dashboard ───────────────────────────────── */
  if (profile.variant === 0) {
    return (
      <section aria-labelledby="entity-deep-dive" className="border-t border-silver bg-white">
        <FaqSchema faqs={profile.faqs} />
        <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10">
          <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-orange">
                {profile.eyebrow}
              </p>
              <h2 id="entity-deep-dive" className="mt-2 text-2xl font-extrabold text-navy">
                {profile.heading}
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-text-muted">
                {profile.intro}
              </p>

              <h3 className="mt-6 text-sm font-extrabold text-navy">What this {label} covers</h3>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {profile.highlights.map((highlight) => (
                  <li key={highlight} className="flex gap-2 text-[13px] leading-snug text-text">
                    <span aria-hidden="true" className="mt-1 text-orange">
                      ▪
                    </span>
                    {highlight}
                  </li>
                ))}
              </ul>
            </div>
            <StatCards profile={profile} tone="light" />
          </div>

          <div className="mt-10 grid gap-8 border-t border-silver pt-8 md:grid-cols-[0.9fr_1.1fr]">
            <div>
              <h3 className="text-sm font-extrabold text-navy">Part-number prefixes</h3>
              <p className="mt-1 text-[11px] text-text-muted">
                Listed line counts by prefix — useful when the full number is unknown.
              </p>
              <div className="mt-4">
                <RangeBars profile={profile} />
              </div>
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-navy">Sourcing notes</h3>
              <ul className="mt-3 space-y-2">
                {profile.notes.map((note) => (
                  <li key={note} className="flex gap-2 text-[13px] leading-relaxed text-text-muted">
                    <span aria-hidden="true" className="mt-0.5 text-orange">
                      ✓
                    </span>
                    {note}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-10 border-t border-silver pt-8">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h3 className="text-lg font-extrabold text-navy">
                {entityName} — common questions
              </h3>
              <Link href={mailto} target='_blank' rel="noopener noreferrer" className="text-xs font-bold text-orange hover:underline">
                Email your requirement →
              </Link>
            </div>
            <div className="mt-4">
              <FaqGrid faqs={profile.faqs} />
            </div>
          </div>
        </div>
      </section>
    );
  }

  /* ── Variant 1: editorial ───────────────────────────────── */
  if (profile.variant === 1) {
    return (
      <section aria-labelledby="entity-deep-dive" className="border-t border-silver bg-bg">
        <FaqSchema faqs={profile.faqs} />
        <div className="bg-navy text-white">
          <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10">
            <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-orange-light">
                  {profile.eyebrow}
                </p>
                <h2 id="entity-deep-dive" className="mt-2 text-2xl font-extrabold md:text-3xl">
                  {profile.heading}
                </h2>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/70">
                  {profile.intro}
                </p>
                <Link
                  href={mailto}
                  target='_blank'
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex rounded-lg bg-orange px-4 py-2 text-xs font-bold text-white transition hover:bg-orange-light"
                >
                  Request a {entityName} quote
                </Link>
              </div>
              <StatCards profile={profile} tone="dark" />
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10">
          <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr]">
            <div>
              <h3 className="text-lg font-extrabold text-navy">Coverage highlights</h3>
              <ul className="mt-4 space-y-3">
                {profile.highlights.map((highlight) => (
                  <li
                    key={highlight}
                    className="border-l-2 border-orange/50 pl-3 text-[13px] leading-relaxed text-text"
                  >
                    {highlight}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-extrabold text-navy">Part-number prefixes</h3>
              <div className="mt-4 overflow-hidden rounded-xl border border-silver bg-white">
                <table className="w-full text-left text-[12px]">
                  <thead className="bg-silver/40 text-[10px] uppercase tracking-[0.1em] text-slate-500">
                    <tr>
                      <th scope="col" className="px-4 py-2 font-bold">
                        Prefix
                      </th>
                      <th scope="col" className="px-4 py-2 font-bold">
                        Listed lines
                      </th>
                      <th scope="col" className="px-4 py-2 font-bold">
                        Share
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-silver">
                    {profile.ranges.map((range) => {
                      const total = profile.ranges.reduce((sum, item) => sum + item.count, 0) || 1;
                      return (
                        <tr key={range.label}>
                          <td className="px-4 py-2 font-mono font-bold text-navy">{range.label}</td>
                          <td className="px-4 py-2 text-text-muted">{range.count}</td>
                          <td className="px-4 py-2 text-text-muted">
                            {Math.round((range.count / total) * 100)}%
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <h3 className="mt-6 text-lg font-extrabold text-navy">Sourcing notes</h3>
              <ul className="mt-3 space-y-2">
                {profile.notes.map((note) => (
                  <li key={note} className="text-[13px] leading-relaxed text-text-muted">
                    — {note}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-10">
            <h3 className="text-lg font-extrabold text-navy">{entityName} — common questions</h3>
            <div className="mt-4">
              <FaqAccordion faqs={profile.faqs} />
            </div>
          </div>
        </div>
      </section>
    );
  }

  /* ── Variant 2: banded ──────────────────────────────────── */
  return (
    <section aria-labelledby="entity-deep-dive" className="border-t border-silver bg-white">
      <FaqSchema faqs={profile.faqs} />
      <div className="bg-silver/30">
        <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-orange">
                {profile.eyebrow}
              </p>
              <h2 id="entity-deep-dive" className="mt-2 text-2xl font-extrabold text-navy">
                {profile.heading}
              </h2>
            </div>
            <Link href={mailto} target='_blank' rel="noopener noreferrer" className="text-xs font-bold text-orange hover:underline">
              sales@aeroturbinespare.com →
            </Link>
          </div>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-text-muted">{profile.intro}</p>
          <div className="mt-6">
            <StatCards profile={profile} tone="light" />
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <h3 className="text-sm font-extrabold uppercase tracking-[0.08em] text-navy">
              Coverage
            </h3>
            <ul className="mt-3 space-y-2">
              {profile.highlights.map((highlight) => (
                <li key={highlight} className="text-[13px] leading-relaxed text-text">
                  • {highlight}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-extrabold uppercase tracking-[0.08em] text-navy">
              Part-number prefixes
            </h3>
            <div className="mt-3">
              <RangeChips profile={profile} />
            </div>
          </div>
          <div>
            <h3 className="text-sm font-extrabold uppercase tracking-[0.08em] text-navy">
              Sourcing notes
            </h3>
            <ul className="mt-3 space-y-2">
              {profile.notes.map((note) => (
                <li key={note} className="text-[13px] leading-relaxed text-text-muted">
                  {note}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-silver pt-8">
          <h3 className="text-lg font-extrabold text-navy">{entityName} — common questions</h3>
          <div className="mt-4">
            <FaqNumbered faqs={profile.faqs} />
          </div>
        </div>
      </div>
    </section>
  );
}
