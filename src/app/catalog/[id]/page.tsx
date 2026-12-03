import { notFound, redirect } from 'next/navigation';
import { getProductById, getProductBySlug } from '@/lib/catalog-data';

/** Legacy `/catalog/{id}` URLs permanently resolve to AGO-style product URLs. */
export default async function LegacyCatalogItemPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = getProductById(id) || getProductBySlug(id);
  if (!product) notFound();

  redirect(`/products/${product.slug}`);
}
