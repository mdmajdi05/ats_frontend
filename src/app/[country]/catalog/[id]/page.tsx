import { notFound, redirect } from 'next/navigation';
import { getProductById, getProductBySlug } from '@/lib/catalog-data';

/** Country-prefixed legacy product URL → country-prefixed canonical product URL. */
export default async function CountryLegacyCatalogItemPage({
  params,
}: {
  params: Promise<{ country: string; id: string }>;
}) {
  const { country, id } = await params;
  const product = getProductById(id) || getProductBySlug(id);
  if (!product) notFound();

  redirect(`/${country}/products/${product.slug}`);
}
