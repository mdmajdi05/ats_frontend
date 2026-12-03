// Country-prefixed mirror of /categories with localized SEO metadata.
import Page from '@/app/categories/page';
import { metadata as baseMetadata } from '@/app/categories/layout';
import { withCountryMetadata } from '@/lib/country-seo';

export const generateMetadata = withCountryMetadata(baseMetadata, '/categories');

export default Page;
