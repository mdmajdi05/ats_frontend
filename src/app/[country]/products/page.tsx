// Country-prefixed mirror of the canonical /products listing.
// Every market gets its own title, description, canonical and hreflang set.
import Page, { generateMetadata as baseGenerateMetadata } from '@/app/products/page';
import { withCountryMetadata } from '@/lib/country-seo';

export const generateMetadata = withCountryMetadata(baseGenerateMetadata, '/products');

export default Page;
