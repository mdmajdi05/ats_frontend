/**
 * Single source of truth for font sizes.
 * Every heading, paragraph, label and badge in the brands / categories pages
 * (and the AboutCompanyArticle section) pulls from here, so a size change is
 * made once. Class names are written out in full so Tailwind can detect them.
 *
 *  Role           Mobile → Desktop     Used for
 *  ─────────────  ───────────────────  ─────────────────────────────────────
 *  eyebrow        12px                 small uppercase kicker above a heading
 *  h1             30px → 48px          one per page (hero title)
 *  h2             24px → 36px          major section headings
 *  h2Panel        20px                 headings inside cards / panels
 *  h3             16px → 18px          card and step titles
 *  lead           14px → 16px          intro paragraphs, subtitles, article copy
 *  body           14px                 card text, list items, table cells
 *  small          12px                 meta text, notes, tags, badges, pills
 *  stat           24px → 30px          big numbers in stat panels
 *  button         14px                 buttons / CTA links
 */
export const TYPE = {
  eyebrow: 'text-xs font-extrabold uppercase tracking-[0.18em]',
  h1: 'text-3xl font-bold leading-tight md:text-5xl',
  h2: 'text-2xl font-bold leading-tight md:text-4xl',
  h2Panel: 'text-xl font-extrabold leading-snug',
  h3: 'text-base font-bold leading-snug md:text-lg',
  lead: 'text-sm leading-7 md:text-base',
  body: 'text-sm leading-relaxed',
  small: 'text-xs leading-relaxed',
  pill: 'text-xs font-semibold',
  stat: 'text-2xl font-black tabular-nums md:text-3xl',
  button: 'text-sm font-bold',
} as const;
