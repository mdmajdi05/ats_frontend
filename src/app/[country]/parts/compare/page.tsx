// Country-prefixed mirror: same page, market-specific SEO metadata.
// The canonical URL is the country URL itself; x-default stays un-prefixed.
import Page from '@/app/parts/compare/page';
import { metadata as baseMetadata } from '@/app/parts/compare/layout';
import { withCountryMetadata } from '@/lib/country-seo';

export const generateMetadata = withCountryMetadata(
  baseMetadata,
  '/parts/compare',
);

export default Page;
