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
import { getProductGallery, getProductImage } from '@/lib/catalog/images';
import { buildProductContent } from '@/lib/catalog/product-content';
import { BreadcrumbJsonLd } from '@/components/seo/JsonLd';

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
    email: `https://mail.google.com/mail/?view=cm&fs=1&to=${SITE_EMAIL}?su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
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
 * Server-rendered product detail. The image sits on the left and the verified
 * part details on the right. Copy, section shape and the related-product set are
 * derived from the exact brand / category / type / part number, so no two pages
 * in the range collapse into the same template.
 */
export default function ProductDetail({ product }: ProductDetailProps) {
  const categorySlug = product.categorySlug || product.category;
  const category = getCategoryBySlug(categorySlug);
  const brand = getBrandBySlug(brandSlug(product.manufacturer));
  const related = getRelatedProducts(product, 12);
  const content = buildProductContent(product, related);
  const links = quoteLinks(product);

  const gallery = getProductGallery(product);
  const primaryImage = getProductImage(product);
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
          <nav className="mb-5 flex flex-wrap items-center gap-2 text-[11px] font-semibold text-text-muted">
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

          {/* Left: related imagery. Right: verified product details. */}
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(340px,440px)]">
            <section className="min-w-0">
              <div className="overflow-hidden rounded-2xl border border-silver bg-white">
                <div className="relative h-[340px] bg-bg md:h-[500px]">
                  <img
                    src={primaryImage}
                    alt={`${product.manufacturer} ${product.partNumber} — ${product.type}`}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                    <span className="rounded-full bg-navy/90 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wide text-white backdrop-blur">
                      {product.type}
                    </span>
                    <span className="rounded-full bg-white/90 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wide text-navy backdrop-blur">
                      {availabilityLabel(product.stockStatus)}
                    </span>
                  </div>
                </div>
                {gallery.length > 1 && (
                  <div className="flex gap-2 overflow-x-auto border-t border-silver p-3">
                    {gallery.map((image, index) => (
                      <img
                        key={`${image}-${index}`}
                        src={image}
                        alt={`${product.type} related view ${index + 1}`}
                        className="h-[72px] w-[104px] shrink-0 rounded-lg object-cover ring-1 ring-silver"
                        loading="lazy"
                      />
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-silver bg-white p-4">
                  <p className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-text-muted">
                    <Layers className="h-3.5 w-3.5 text-orange" /> Category
                  </p>
                  <Link href={`/categories/${categorySlug}`} className="mt-2 block text-sm font-bold text-navy hover:text-orange">
                    {categoryName}
                  </Link>
                </div>
                <div className="rounded-xl border border-silver bg-white p-4">
                  <p className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-text-muted">
                    <FileText className="h-3.5 w-3.5 text-orange" /> Component
                  </p>
                  <p className="mt-2 text-sm font-bold text-navy">{product.type}</p>
                </div>
                <div className="rounded-xl border border-silver bg-white p-4">
                  <p className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-text-muted">
                    <PackageSearch className="h-3.5 w-3.5 text-orange" /> Condition
                  </p>
                  <p className="mt-2 text-sm font-bold text-navy">{product.condition}</p>
                </div>
              </div>
            </section>

            <section className="min-w-0 pr-4 md:pr-8 lg:pr-12">
              <p className="text-[11px] font-extrabold uppercase tracking-[1.4px] text-orange">
                {product.manufacturer} · {categoryName}
              </p>
              <h1 className="mt-2 text-3xl font-extrabold leading-[1.08] tracking-tight text-navy md:text-[40px]">
                {product.partNumber}
              </h1>
              <p className="mt-3 text-[13px] leading-relaxed text-text-muted">
                {product.manufacturer} {product.type} listed for verified, quote-based sourcing.
              </p>
              {showSubtitle && (
                <p className="mt-2 text-[12px] leading-relaxed text-text-muted">
                  Source description: <span className="font-semibold text-navy">{subtitle}</span>
                </p>
              )}

              <div className="mt-5 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[11px] font-bold text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Part-number verified
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-silver bg-white px-3 py-1.5 text-[11px] font-bold text-navy">
                  {availabilityLabel(product.stockStatus)}
                </span>
              </div>

              <div className="mt-6 overflow-hidden rounded-2xl border border-silver bg-white">
                <dl className="divide-y divide-silver">
                  <div className="flex justify-between gap-4 px-5 py-3.5">
                    <dt className="text-[11px] font-bold uppercase tracking-wide text-text-muted">Part number</dt>
                    <dd className="text-right font-mono text-[13px] font-bold text-navy">{product.partNumber}</dd>
                  </div>
                  <div className="flex justify-between gap-4 px-5 py-3.5">
                    <dt className="text-[11px] font-bold uppercase tracking-wide text-text-muted">Brand</dt>
                    <dd className="text-right text-[13px] font-bold text-navy">
                      <Link href={`/brands/${brandSlug(product.manufacturer)}`} className="hover:text-orange">
                        {product.manufacturer}
                      </Link>
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 px-5 py-3.5">
                    <dt className="text-[11px] font-bold uppercase tracking-wide text-text-muted">Type</dt>
                    <dd className="text-right text-[13px] font-bold text-navy">{product.type}</dd>
                  </div>
                  {product.nsn && (
                    <div className="flex justify-between gap-4 px-5 py-3.5">
                      <dt className="text-[11px] font-bold uppercase tracking-wide text-text-muted">NSN</dt>
                      <dd className="text-right font-mono text-[13px] font-bold text-navy">{product.nsn}</dd>
                    </div>
                  )}
                  {product.cage && (
                    <div className="flex justify-between gap-4 px-5 py-3.5">
                      <dt className="text-[11px] font-bold uppercase tracking-wide text-text-muted">CAGE</dt>
                      <dd className="text-right font-mono text-[13px] font-bold text-navy">{product.cage}</dd>
                    </div>
                  )}
                </dl>
              </div>

              <div className="sticky top-5 mt-5 rounded-2xl border border-orange/30 bg-white p-5 shadow-sm">
                <p className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[1.2px] text-orange">
                  <PackageSearch className="h-4 w-4" /> Sourced on request
                </p>
                <h2 className="mt-2 text-xl font-extrabold tracking-tight text-navy">
                  Quote {product.manufacturer} {product.partNumber}
                </h2>
                <p className="mt-2 text-[12px] leading-relaxed text-text-muted">
                  {content.brandLine} No online price is shown because condition, quantity and
                  documentation change the offer.
                </p>
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  <a href={links.email} className="flex items-center justify-center gap-2 rounded-lg bg-navy px-4 py-3 text-[12px] font-bold text-white transition hover:bg-navy-light" target='_blank'>
                    <Mail className="h-4 w-4" /> Request a Quote
                  </a>
                  {links.whatsappNumber && (
                    <a href={links.whatsapp} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 rounded-lg bg-[#25d366] px-4 py-3 text-[12px] font-bold text-white transition hover:bg-[#1eb857]" 
                    >
                      <MessageCircle className="h-4 w-4" /> WhatsApp
                    </a>
                  )}
                </div>
                <p className="mt-4 flex items-start gap-2 text-[11px] leading-relaxed text-text-muted">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  Part-number verification and documentation review are completed before an offer is issued.
                </p>
              </div>
            </section>
          </div>

          {/* Per-product sections: different order, heading and copy for each part. */}
          <div className="mt-12 grid gap-5 lg:grid-cols-2">
            {content.sections.map((section, index) => {
              const isWide = section.id === 'source' || section.tone === 'dark' || (content.variant % 3 === 0 && index === 0);
              return (
                <section
                  key={section.id}
                  className={[
                    'rounded-2xl border p-6',
                    isWide ? 'lg:col-span-2' : '',
                    section.tone === 'dark'
                      ? 'border-navy bg-navy text-white'
                      : section.tone === 'accent'
                        ? 'border-orange/30 bg-white'
                        : 'border-silver bg-white',
                  ].join(' ')}
                >
                  <p
                    className={[
                      'text-[10px] font-extrabold uppercase tracking-[1.2px]',
                      section.tone === 'dark' ? 'text-orange-light' : 'text-orange',
                    ].join(' ')}
                  >
                    {section.eyebrow}
                  </p>
                  <h2
                    className={[
                      'mt-2 text-xl font-extrabold tracking-tight',
                      section.tone === 'dark' ? 'text-white' : 'text-navy',
                    ].join(' ')}
                  >
                    {section.title}
                  </h2>
                  <div className="mt-3 space-y-3">
                    {section.paragraphs.map((paragraph) => (
                      <p
                        key={paragraph}
                        className={[
                          'text-[13px] leading-relaxed',
                          section.tone === 'dark' ? 'text-white/75' : 'text-text-muted',
                        ].join(' ')}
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
                            'flex gap-2 rounded-lg px-3 py-2 text-[12px] leading-snug',
                            section.tone === 'dark' ? 'bg-white/5 text-white/80' : 'bg-bg text-text',
                          ].join(' ')}
                        >
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-orange" />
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
                <p className="text-[10px] font-extrabold uppercase tracking-[1.3px] text-orange">
                  Related product range
                </p>
                <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-navy">
                  {related.length} parts related to {product.partNumber}
                </h2>
                <p className="mt-1 text-[12px] text-text-muted">
                  Closest {product.manufacturer} and {categoryName} references, selected from real product records.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 text-[11px] font-bold">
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
                    <span className="block truncate text-[10px] font-bold uppercase tracking-wide text-orange">
                      {item.manufacturer}
                    </span>
                    <span className="mt-0.5 block truncate text-sm font-extrabold text-navy group-hover:text-orange">
                      {item.partNumber}
                    </span>
                    <span className="mt-0.5 block truncate text-[11px] text-text-muted">
                      {item.type}
                    </span>
                    <span className="mt-1 block truncate text-[10px] text-slate-400">
                      {getCategoryBySlug(item.categorySlug || item.category)?.name || item.category}
                    </span>
                  </span>
                  <ArrowUpRight className="mr-1 h-4 w-4 shrink-0 text-slate-300 transition group-hover:text-orange" />
                </Link>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3 text-[11px] font-bold">
              <Link href="/part-numbers" className="text-navy hover:text-orange">A–Z part number index</Link>
              <span className="text-silver-dark">·</span>
              <Link href="/cross-reference" className="text-navy hover:text-orange">Cross-reference search</Link>
            </div>
          </section>

          <section className="mt-12 rounded-2xl border border-silver bg-white p-6">
            <h2 className="text-xl font-extrabold text-navy">Questions about {product.partNumber}</h2>
            <div className="mt-4 divide-y divide-silver">
              {faqs.map((faq) => (
                <details key={faq.q} className="group py-4">
                  <summary className="cursor-pointer list-none text-sm font-bold text-navy marker:hidden">
                    {faq.q}
                  </summary>
                  <p className="mt-2 text-[13px] leading-relaxed text-text-muted">{faq.a}</p>
                </details>
              ))}
            </div>
          </section>

          <section className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-navy px-6 py-6 text-white">
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-[1.2px] text-orange-light">
                Need this part?
              </p>
              <h2 className="mt-1 text-xl font-extrabold">
                Quote {product.manufacturer} {product.partNumber}
              </h2>
              <p className="mt-1 text-xs text-white/70">
                {brand?.name || product.manufacturer} · {categoryName}
              </p>
            </div>
            <a href={links.email} className="inline-flex items-center gap-2 rounded-lg bg-orange px-5 py-3 text-xs font-bold text-white transition hover:bg-orange-dark" target="_blank">
              Send requirement <ArrowRight className="h-4 w-4" />
            </a>
          </section>
        </div>
      </main>
    </>
  );
}
