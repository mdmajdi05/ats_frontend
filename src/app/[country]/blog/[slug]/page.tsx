// Country-prefixed mirror: same page, market-specific SEO metadata.
// The canonical URL is the country URL itself; x-default stays un-prefixed.
import Page, { generateMetadata as baseGenerateMetadata } from '@/app/blog/[slug]/page';
import { withCountryMetadata, pathFromParams } from '@/lib/country-seo';

export const generateMetadata = withCountryMetadata(
  baseGenerateMetadata,
  (params) => pathFromParams('/blog/[slug]', params),
);

export default Page;
