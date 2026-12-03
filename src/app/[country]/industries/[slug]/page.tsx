// Country-prefixed mirror: same page, market-specific SEO metadata.
// The canonical URL is the country URL itself; x-default stays un-prefixed.
import Page from '@/app/industries/[slug]/page';
import { generateMetadata as baseGenerateMetadata } from '@/app/industries/[slug]/layout';
import { withCountryMetadata, pathFromParams } from '@/lib/country-seo';

export const generateMetadata = withCountryMetadata(
  baseGenerateMetadata,
  (params) => pathFromParams('/industries/[slug]', params),
);

export default Page;
