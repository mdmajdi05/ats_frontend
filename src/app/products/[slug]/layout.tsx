import type { Metadata } from 'next';
import { seoMeta, clampDescription } from '@/lib/seo';
import { getProductBySlug, getCategoryBySlug } from '@/lib/catalog-data';
import { buildProductContent } from '@/lib/catalog/product-content';
import { getProductImage } from '@/lib/catalog/images';
import { getProductCategory } from './product-category';

/**
 * Only nav taxonomy categories are pre-rendered. The 55k AGO-style product
 * slugs are rendered on demand so a build never tries to emit millions of
 * country-variant pages.
 */
export async function generateStaticParams() {
  const { getNavProductSlugs } = await import('./product-category');
  return getNavProductSlugs();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;

  // AGO-style product URLs take precedence over nav-category URLs.
  const product = getProductBySlug(slug);
  if (product) {
    const content = buildProductContent(product);
    const categoryName = getCategoryBySlug(product.categorySlug || product.category)?.name || product.category;
    const title = `${product.manufacturer} ${product.partNumber} | ${product.type}`;
    return seoMeta({
      title,
      description: content.metaDescription,
      path: `/products/${product.slug}`,
      keywords: [
        product.partNumber,
        product.manufacturer,
        product.type,
        categoryName,
        'gas turbine spare parts',
        ...(product.aliases || []),
      ].join(', '),
      ogImage: getProductImage(product),
    });
  }

  const category = await getProductCategory(slug);

  if (!category) {
    return {
      title: 'Product Not Found',
      robots: { index: false, follow: true },
    };
  }

  const title = category.name;
  const description = clampDescription(
    `Browse ${category.name}${category.manufacturer ? ` by ${category.manufacturer}` : ''}. Submit an RFQ to confirm fitment, availability, pricing, lead time, and documentation for a specific part.`,
  );

  const isTurbineCategory = !category.slug.startsWith('av-');

  const keywords = [
    category.name,
    'aerospace products',
    ...(isTurbineCategory ? ['turbine products', 'gas turbine parts'] : []),
    category.manufacturer || '',
    'MRO supplies',
    'NSN parts',
  ].filter(Boolean);

  return seoMeta({
    title,
    description,
    path: `/products/${category.slug}`,
    keywords: keywords.join(', '),
  });
}

export default function ProductLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
