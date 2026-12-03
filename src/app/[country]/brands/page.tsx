// Country-prefixed mirror: same page, market-specific SEO metadata.
// The canonical URL is the country URL itself; x-default stays un-prefixed.
import Page, { metadata as baseMetadata } from '@/app/brands/page';
import { withCountryMetadata } from '@/lib/country-seo';

export const generateMetadata = withCountryMetadata(
  baseMetadata,
  '/brands',
);

export default Page;
