import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  FileText,
  Layers,
  Mail,
  MessageCircle,
  PackageSearch,
  ShieldCheck,
} from 'lucide-react';
import type { Product } from '@/types';
import { SITE_EMAIL, SITE_PHONE_WHATSAPP, SITE_URL } from '@/lib/constants';
import {
  brandSlug,
  getBrandBySlug,
  getCategoryBySlug,
  getRelatedProducts,
} from '@/lib/catalog-data';
import { getProductImage } from '@/lib/catalog/images';
import { buildProductContent } from '@/lib/catalog/product-content';
import { BreadcrumbJsonLd } from '@/components/seo/JsonLd';

/**
 * Single type scale for the whole page. Every size is rem-based, so it follows
 * the responsive root font-size set in the root layout. Do not use px text sizes here.
 *
 *   text-sm   -> eyebrows, labels, badges, breadcrumbs, meta
 *   text-base -> body copy, values, buttons, list items
 *   text-lg   -> card titles
 *   text-xl+  -> section headings / H1
 */
const TEXT = {
  eyebrow: 'text-sm font-extrabold uppercase tracking-wider',
  label: 'text-sm font-bold uppercase tracking-wide text-text-muted',
  meta: 'text-sm text-text-muted',
  body: 'text-base leading-relaxed text-text-muted',
  value: 'text-base font-bold text-navy',
  button: 'text-base font-bold',
  title: 'text-lg font-extrabold tracking-tight text-navy',
  heading: 'text-xl font-extrabold tracking-tight md:text-2xl',
} as const;

function quoteLinks(product: Product) {
  const subject = `Quotation request — ${product.manufacturer} ${product.partNumber}`;
  const body = [
    'Hello AeroTurbineSpare,',
    '',
    `Please quote: ${product.manufacturer} ${product.partNumber}`,
    `Category: ${product.category}`,
    `Type: ${product.type}`,
    '',
    'Quantity:',
    'Required condition:',
    'Destination:',
    'Required by:',
    '',
    'Please confirm availability, documentation and lead time.',
  ].join('\n');
  const whatsappNumber = SITE_PHONE_WHATSAPP.replace(/\D/g, '');
  return {
    email: `https://mail.google.com/mail/?view=cm&fs=1&to=${SITE_EMAIL}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
    whatsapp: `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
      `Hi AeroTurbineSpare, please quote ${product.manufacturer} ${product.partNumber}.`,
    )}`,
    whatsappNumber,
  };
}

function availabilityLabel(stock: string): string {
  if (stock === 'In Stock') return 'In stock';
  if (stock === 'On Order') return 'On order';
  if (stock === 'Limited') return 'Limited availability';
  if (stock === 'Obsolete') return 'Legacy reference';
  return 'Availability on request';
}

function schemaAvailability(stock: string): string {
  if (stock === 'In Stock') return 'https://schema.org/InStock';
  if (stock === 'Limited') return 'https://schema.org/LimitedAvailability';
  if (stock === 'Obsolete') return 'https://schema.org/Discontinued';
  return 'https://schema.org/PreOrder';
}

interface ProductDetailProps {
  product: Product;
}

/**
 * Server-rendered product detail. Product information sits on the left and the
 * verified part details / quote card on the right. Copy, section shape and the
 * related-product set are derived from the exact brand / category / type / part
 * number, so no two pages in the range collapse into the same template.
 */
export default function ProductDetail({ product }: ProductDetailProps) {
  const categorySlug = product.categorySlug || product.category;
  const category = getCategoryBySlug(categorySlug);
  const brand = getBrandBySlug(brandSlug(product.manufacturer));
  const related = getRelatedProducts(product, 12);
  const content = buildProductContent(product, related);
  const links = quoteLinks(product);

  const primaryImage = getProductImage(product); // still used for schema.org
  const categoryName = category?.name || product.category;
  const subtitle = product.displayTitle || product.shortDescription;
  const showSubtitle = subtitle && subtitle.toLowerCase() !== product.partNumber.toLowerCase();

  const relatedPartNumbers = related.slice(0, 6).map((item) => item.partNumber);
  const faqs = [
    {
      q: `Is ${product.partNumber} the correct reference for my ${product.manufacturer} unit?`,
      a: `Confirm the part number against the nameplate, drawing, removal record or supersession data for your ${product.manufacturer} installation. ${content.partProfile} ${content.brandLine} Our team checks the exact reference before quoting.`,
    },
    {
      q: `What does the ${product.partNumber} source record contain?`,
      a: content.attributes.length
        ? `The source record includes ${content.attributes
            .map((attribute) => `${attribute.label.toLowerCase()} ${attribute.value}`)
            .join('; ')}. ${content.recordLabel ? `The listed component label is “${content.recordLabel}”.` : ''}`
        : `The source record lists ${product.partNumber} by part number and component type (${product.type}). No dimensional, material or rating data is published, so configuration is verified case by case.`,
    },
    {
      q: `How is ${product.manufacturer} ${product.partNumber} checked before a quote?`,
      a: `${content.categoryLine} ${content.inspection.slice(0, 2).join(' ')} Final part-number and quantity checks are completed before dispatch.`,
    },
    {
      q: `Which nearby references should I compare with ${product.partNumber}?`,
      a: relatedPartNumbers.length
        ? `The closest published references are ${relatedPartNumbers.join(', ')}. They share the ${categoryName} context, but each is checked on its own number before any substitution is suggested.`
        : `No close sibling is published for ${product.partNumber}. Send the installed reference and our sourcing team will trace the correct ${product.manufacturer} record.`,
    },
  ];

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: `${product.manufacturer} ${product.partNumber}`,
    sku: product.partNumber,
    mpn: product.partNumber,
    description: content.metaDescription,
    image: `${SITE_URL}${primaryImage}`,
    brand: { '@type': 'Brand', name: product.manufacturer },
    category: categoryName,
    url: `${SITE_URL}/products/${product.slug}`,
    additionalProperty: content.attributes.map((attribute) => ({
      '@type': 'PropertyValue',
      name: attribute.label,
      value: attribute.value,
    })),
    isRelatedTo: related.slice(0, 6).map((item) => ({
      '@type': 'Product',
      name: `${item.manufacturer} ${item.partNumber}`,
      url: `${SITE_URL}/products/${item.slug}`,
    })),
    offers: {
      '@type': 'Offer',
      priceCurrency: 'USD',
      availability: schemaAvailability(product.stockStatus),
      url: `${SITE_URL}/products/${product.slug}`,
      seller: { '@type': 'Organization', name: 'AeroTurbineSpare' },
    },
  };
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.q,
      acceptedAnswer: { '@type': 'Answer', text: faq.a },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema).replace(/</g, '\\u003c') }}
      />
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: '/' },
          { name: 'Products', url: '/products' },
          { name: categoryName, url: `/categories/${categorySlug}` },
          { name: product.manufacturer, url: `/brands/${brandSlug(product.manufacturer)}` },
          { name: product.partNumber, url: `/products/${product.slug}` },
        ]}
      />

      <main className="bg-bg pb-16">
        <div className="mx-auto max-w-[1280px] px-5 pt-6">
          <nav className={`mb-5 flex flex-wrap items-center gap-2 font-semibold ${TEXT.meta}`}>
            <Link href="/" className="hover:text-orange">Home</Link>
            <span>›</span>
            <Link href="/products" className="hover:text-orange">Products</Link>
            <span>›</span>
            <Link href={`/categories/${categorySlug}`} className="hover:text-orange">
              {categoryName}
            </Link>
            <span>›</span>
            <Link href={`/brands/${brandSlug(product.manufacturer)}`} className="hover:text-orange">
              {product.manufacturer}
            </Link>
            <span>›</span>
            <span className="text-navy">{product.partNumber}</span>
          </nav>

          {/* Left: product information. Right: verified product details + quote card. */}
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(340px,440px)]">
            {/* On mobile the title and quote card come first, product info follows. */}
            <section className="order-2 min-w-0 lg:order-1">
              <div className="rounded-2xl border border-silver bg-white p-6">
                <p className={`${TEXT.eyebrow} text-orange`}>Product information</p>
                <h2 className={`mt-2 text-navy ${TEXT.heading}`}>About {product.partNumber}</h2>
                <p className={`mt-3 ${TEXT.body}`}>{content.partProfile}</p>
                <p className={`mt-2 ${TEXT.body}`}>{content.brandLine}</p>

                <div className="mt-5 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-xl border border-silver bg-bg p-4">
                    <p className={`flex items-center gap-1.5 ${TEXT.label}`}>
                      <Layers className="h-4 w-4 text-orange" /> Category
                    </p>
                    <Link href={`/categories/${categorySlug}`} className={`mt-2 block hover:text-orange ${TEXT.value}`}>
                      {categoryName}
                    </Link>
                  </div>
                  <div className="rounded-xl border border-silver bg-bg p-4">
                    <p className={`flex items-center gap-1.5 ${TEXT.label}`}>
                      <PackageSearch className="h-4 w-4 text-orange" /> Condition
                    </p>
                    <p className={`mt-2 ${TEXT.value}`}>{product.condition}</p>
                  </div>
                  <div className="rounded-xl border border-silver bg-bg p-4">
                    <p className={`flex items-center gap-1.5 ${TEXT.label}`}>
                      <CheckCircle2 className="h-4 w-4 text-orange" /> Availability
                    </p>
                    <p className={`mt-2 ${TEXT.value}`}>{availabilityLabel(product.stockStatus)}</p>
                  </div>
                </div>

                <div className="mt-6">
                  <h3 className={`flex items-center gap-2 ${TEXT.title}`}>
                    <FileText className="h-4 w-4 text-orange" /> Source record
                  </h3>
                  {content.attributes.length > 0 || content.recordLabel ? (
                    <dl className="mt-3 divide-y divide-silver rounded-xl border border-silver">
                      {content.recordLabel && (
                        <div className="flex justify-between gap-4 px-4 py-3">
                          <dt className={TEXT.label}>Component label</dt>
                          <dd className={`text-right ${TEXT.value}`}>{content.recordLabel}</dd>
                        </div>
                      )}
                      {content.attributes.map((attribute) => (
                        <div key={attribute.label} className="flex justify-between gap-4 px-4 py-3">
                          <dt className={TEXT.label}>{attribute.label}</dt>
                          <dd className={`text-right ${TEXT.value}`}>{attribute.value}</dd>
                        </div>
                      ))}
                    </dl>
                  ) : (
                    <p className={`mt-3 ${TEXT.body}`}>
                      No dimensional, material or rating data is published for {product.partNumber};
                      configuration is verified case by case.
                    </p>
                  )}
                </div>

                <div className="mt-6">
                  <h3 className={`flex items-center gap-2 ${TEXT.title}`}>
                    <ShieldCheck className="h-4 w-4 text-emerald-600" /> Checked before quoting
                  </h3>
                  <p className={`mt-2 ${TEXT.body}`}>{content.categoryLine}</p>
                  {content.inspection.length > 0 && (
                    <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                      {content.inspection.slice(0, 4).map((step) => (
                        <li
                          key={step}
                          className="flex gap-2 rounded-lg bg-bg px-3 py-2 text-base leading-snug text-text"
                        >
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-orange" />
                          {step}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </section>

            <section className="order-1 min-w-0 pr-4 md:pr-8 lg:order-2 lg:pr-12">
              <p className={`${TEXT.eyebrow} text-orange`}>
                {product.manufacturer} · {categoryName}
              </p>
              <h1 className="mt-2 text-3xl font-extrabold leading-[1.08] tracking-tight text-navy md:text-4xl">
                {product.partNumber}
              </h1>
              <p className={`mt-3 ${TEXT.body}`}>
                {product.manufacturer} {product.type} listed for verified, quote-based sourcing.
              </p>
              {showSubtitle && (
                <p className={`mt-2 ${TEXT.body}`}>
                  Source description: <span className="font-semibold text-navy">{subtitle}</span>
                </p>
              )}

              <div className="mt-5 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-sm font-bold text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" /> Part-number verified
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-silver bg-white px-3 py-1.5 text-sm font-bold text-navy">
                  {availabilityLabel(product.stockStatus)}
                </span>
              </div>

              <div className="mt-6 overflow-hidden rounded-2xl border border-silver bg-white">
                <dl className="divide-y divide-silver">
                  <div className="flex justify-between gap-4 px-5 py-3.5">
                    <dt className={TEXT.label}>Part number</dt>
                    <dd className={`text-right font-mono ${TEXT.value}`}>{product.partNumber}</dd>
                  </div>
                  <div className="flex justify-between gap-4 px-5 py-3.5">
                    <dt className={TEXT.label}>Brand</dt>
                    <dd className={`text-right ${TEXT.value}`}>
                      <Link href={`/brands/${brandSlug(product.manufacturer)}`} className="hover:text-orange">
                        {product.manufacturer}
                      </Link>
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 px-5 py-3.5">
                    <dt className={TEXT.label}>Type</dt>
                    <dd className={`text-right ${TEXT.value}`}>{product.type}</dd>
                  </div>
                  {product.nsn && (
                    <div className="flex justify-between gap-4 px-5 py-3.5">
                      <dt className={TEXT.label}>NSN</dt>
                      <dd className={`text-right font-mono ${TEXT.value}`}>{product.nsn}</dd>
                    </div>
                  )}
                  {product.cage && (
                    <div className="flex justify-between gap-4 px-5 py-3.5">
                      <dt className={TEXT.label}>CAGE</dt>
                      <dd className={`text-right font-mono ${TEXT.value}`}>{product.cage}</dd>
                    </div>
                  )}
                </dl>
              </div>

              <div className="sticky top-5 mt-5 rounded-2xl border border-orange/30 bg-white p-5 shadow-sm">
                <p className={`flex items-center gap-2 text-orange ${TEXT.eyebrow}`}>
                  <PackageSearch className="h-4 w-4" /> Sourced on request
                </p>
                <h2 className={`mt-2 text-navy ${TEXT.heading}`}>
                  Quote {product.manufacturer} {product.partNumber}
                </h2>
                <p className={`mt-2 ${TEXT.body}`}>
                  {content.brandLine} No online price is shown because condition, quantity and
                  documentation change the offer.
                </p>
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  <a
                    href={links.email}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`flex items-center justify-center gap-2 rounded-lg bg-navy px-4 py-3 text-white transition hover:bg-navy-light ${TEXT.button}`}
                  >
                    <Mail className="h-4 w-4" /> Request a Quote
                  </a>
                  {links.whatsappNumber && (
                    <a
                      href={links.whatsapp}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`flex items-center justify-center gap-2 rounded-lg bg-[#25d366] px-4 py-3 text-white transition hover:bg-[#1eb857] ${TEXT.button}`}
                    >
                      <MessageCircle className="h-4 w-4" /> WhatsApp
                    </a>
                  )}
                </div>
                <p className={`mt-4 flex items-start gap-2 leading-relaxed ${TEXT.meta}`}>
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  Part-number verification and documentation review are completed before an offer is issued.
                </p>
              </div>
            </section>
          </div>

          {/* Per-product sections: different order, heading and copy for each part. */}
          <div className="mt-12 grid gap-5 lg:grid-cols-2">
            {content.sections.map((section, index) => {
              const isDark = section.tone === 'dark';
              const isWide = section.id === 'source' || isDark || (content.variant % 3 === 0 && index === 0);
              return (
                <section
                  key={section.id}
                  className={[
                    'rounded-2xl border p-6',
                    isWide ? 'lg:col-span-2' : '',
                    isDark
                      ? 'border-navy bg-navy text-white'
                      : section.tone === 'accent'
                        ? 'border-orange/30 bg-white'
                        : 'border-silver bg-white',
                  ].join(' ')}
                >
                  <p className={`${TEXT.eyebrow} ${isDark ? 'text-orange-light' : 'text-orange'}`}>
                    {section.eyebrow}
                  </p>
                  <h2 className={`mt-2 ${TEXT.heading} ${isDark ? 'text-white' : 'text-navy'}`}>
                    {section.title}
                  </h2>
                  <div className="mt-3 space-y-3">
                    {section.paragraphs.map((paragraph) => (
                      <p
                        key={paragraph}
                        className={`text-base leading-relaxed ${isDark ? 'text-white/75' : 'text-text-muted'}`}
                      >
                        {paragraph}
                      </p>
                    ))}
                  </div>
                  {section.points && section.points.length > 0 && (
                    <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                      {section.points.map((point) => (
                        <li
                          key={point}
                          className={[
                            'flex gap-2 rounded-lg px-3 py-2 text-base leading-snug',
                            isDark ? 'bg-white/5 text-white/80' : 'bg-bg text-text',
                          ].join(' ')}
                        >
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-orange" />
                          {point}
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              );
            })}
          </div>

          {/* Twelve canonical product links on every product page. */}
          <section className="mt-12">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className={`${TEXT.eyebrow} text-orange`}>Related product range</p>
                <h2 className={`mt-2 text-navy ${TEXT.heading}`}>
                  {related.length} parts related to {product.partNumber}
                </h2>
                <p className={`mt-1 ${TEXT.body}`}>
                  Closest {product.manufacturer} and {categoryName} references, selected from real product records.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 text-sm font-bold">
                <Link href={`/categories/${categorySlug}`} className="text-orange hover:underline">
                  All {categoryName} →
                </Link>
                <Link href={`/brands/${brandSlug(product.manufacturer)}`} className="text-orange hover:underline">
                  All {product.manufacturer} →
                </Link>
              </div>
            </div>

            <div className="mt-5 grid gap-3 md:grid-cols-2">
              {related.map((item) => (
                <Link
                  key={item.id}
                  href={`/products/${item.slug}`}
                  className="group flex min-w-0 items-center gap-3 overflow-hidden rounded-xl border border-silver bg-white p-2.5 transition hover:border-orange/50 hover:shadow-sm"
                >
                  <img
                    src={getProductImage(item)}
                    alt={`${item.manufacturer} ${item.partNumber}`}
                    loading="lazy"
                    className="h-[78px] w-[104px] shrink-0 rounded-lg object-cover"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-bold uppercase tracking-wide text-orange">
                      {item.manufacturer}
                    </span>
                    <span className={`mt-0.5 block truncate group-hover:text-orange ${TEXT.title}`}>
                      {item.partNumber}
                    </span>
                    <span className={`mt-0.5 block truncate ${TEXT.meta}`}>{item.type}</span>
                    <span className="mt-1 block truncate text-sm text-slate-400">
                      {getCategoryBySlug(item.categorySlug || item.category)?.name || item.category}
                    </span>
                  </span>
                  <ArrowUpRight className="mr-1 h-4 w-4 shrink-0 text-slate-300 transition group-hover:text-orange" />
                </Link>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3 text-sm font-bold">
              <Link href="/part-numbers" className="text-navy hover:text-orange">A–Z part number index</Link>
              <span className="text-silver-dark">·</span>
              <Link href="/cross-reference" className="text-navy hover:text-orange">Cross-reference search</Link>
            </div>
          </section>

          <section className="mt-12 rounded-2xl border border-silver bg-white p-6">
            <h2 className={`text-navy ${TEXT.heading}`}>Questions about {product.partNumber}</h2>
            <div className="mt-4 divide-y divide-silver">
              {faqs.map((faq) => (
                <details key={faq.q} className="group py-4">
                  <summary className={`cursor-pointer list-none marker:hidden ${TEXT.value}`}>
                    {faq.q}
                  </summary>
                  <p className={`mt-2 ${TEXT.body}`}>{faq.a}</p>
                </details>
              ))}
            </div>
          </section>

          <section className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-navy px-6 py-6 text-white">
            <div>
              <p className={`${TEXT.eyebrow} text-orange-light`}>Need this part?</p>
              <h2 className={`mt-1 ${TEXT.heading}`}>
                Quote {product.manufacturer} {product.partNumber}
              </h2>
              <p className="mt-1 text-sm text-white/70">
                {brand?.name || product.manufacturer} · {categoryName}
              </p>
            </div>
            <a
              href={links.email}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-2 rounded-lg bg-orange px-5 py-3 text-white transition hover:bg-orange-dark ${TEXT.button}`}
            >
              Send requirement <ArrowRight className="h-4 w-4" />
            </a>
          </section>
        </div>
      </main>
    </>
  );
}