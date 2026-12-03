import { permanentRedirect } from 'next/navigation';

/**
 * The products product range now lives at `/products` (same experience as the
 * AeroTurbine reference build). Old `/products` URLs — including filtered and
 * paginated variants, which Next forwards with the query string — permanently
 * redirect to the new canonical products page.
 */
export default function CatalogPage() {
  permanentRedirect('/products');
}
