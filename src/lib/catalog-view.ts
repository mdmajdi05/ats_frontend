import type { Product } from '@/types';
import type { ListingProduct } from '@/components/catalog/CatalogExplorer';
import { brandSlug, getCategoryBySlug, partTypeName } from './catalog-data';
import { getProductImage } from './catalog/images';

function imageFor(product: Product): string {
  const category = getCategoryBySlug(product.category);
  if (product.imageUrl) return product.imageUrl;
  if (category?.image) return category.image;
  return getProductImage(product);
}

/** Maps a raw product range product to the small payload the client explorer needs. */
export function toListingProduct(product: Product): ListingProduct {
  const category = getCategoryBySlug(product.category);
  return {
    id: product.id,
    slug: product.slug || product.id,
    title: product.shortDescription || product.description,
    partNumber: product.partNumber,
    brand: product.manufacturer,
    brandSlug: brandSlug(product.manufacturer),
    type: partTypeName(product.fsg),
    typeCode: product.fsg,
    category: product.category,
    categoryName: category?.name ?? product.category,
    condition: product.condition,
    stock: product.stockStatus,
    image: imageFor(product),
    nsn: product.nsn,
    cage: product.cage,
  };
}

export function toListingProducts(products: Product[]): ListingProduct[] {
  return products.map(toListingProduct);
}
