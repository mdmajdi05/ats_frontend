// Country-prefixed category page: same product range data, market-specific SEO.
import Page, { generateMetadata as baseGenerateMetadata } from '@/app/categories/[slug]/page';
import { withCountryMetadata, pathFromParams } from '@/lib/country-seo';

export const generateMetadata = withCountryMetadata(
  baseGenerateMetadata,
  (params) => pathFromParams('/categories/[slug]', params),
);

export default Page;
