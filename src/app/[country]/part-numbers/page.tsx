// Country-prefixed mirror: same page, market-specific SEO metadata.
// The canonical URL is the country URL itself; x-default stays un-prefixed.
import Page, { metadata as baseMetadata } from '@/app/part-numbers/page';
import { withCountryMetadata } from '@/lib/country-seo';

export const generateMetadata = withCountryMetadata(
  baseMetadata,
  '/part-numbers',
);

export default Page;
