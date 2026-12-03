// Country-prefixed mirror: same page, market-specific SEO metadata.
// The canonical URL is the country URL itself; x-default stays un-prefixed.
import Page from '@/app/products/page';
import { metadata as baseMetadata } from '@/app/catalog/layout';
import { withCountryMetadata } from '@/lib/country-seo';

export const generateMetadata = withCountryMetadata(
  baseMetadata,
  '/catalog',
);

export default Page;
