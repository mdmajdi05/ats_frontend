// Country-prefixed mirror: same page, market-specific SEO metadata.
// The canonical URL is the country URL itself; x-default stays un-prefixed.
import Page from '@/app/products/[slug]/page';
import { generateMetadata as baseGenerateMetadata } from '@/app/products/[slug]/layout';
import { withCountryMetadata, pathFromParams } from '@/lib/country-seo';

export const generateMetadata = withCountryMetadata(
  baseGenerateMetadata,
  (params) => pathFromParams('/products/[slug]', params),
);

export default Page;
