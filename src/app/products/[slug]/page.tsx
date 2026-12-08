import { notFound } from 'next/navigation';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import ProductDetail from '@/components/catalog/ProductDetail';
import { getProductBySlug } from '@/lib/catalog-data';
import ProductCategoryClient from './ProductCategoryClient';
import { getProductCategory } from './product-category';

/**
 * `/products/{slug}` is canonical for both product details and nav product
 * categories. Product slugs win; everything else falls back to the existing
 * category explorer so existing taxonomy links keep working.
 */
export default async function ProductRoutePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const product = getProductBySlug(slug);
  if (product) {
    return (
      <>
        <Header />
        <ProductDetail product={product} />
        <Footer />
      </>
    );
  }

  const category = await getProductCategory(slug);
  if (!category) notFound();

  return <ProductCategoryClient />;
}