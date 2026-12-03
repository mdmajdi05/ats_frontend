import { NextResponse } from 'next/server';

/**
 * Legacy `/search` endpoint → canonical `/products` listing.
 *
 * Old links use both `?q=` and `?search=`. Map `q` onto `search` so the search
 * field is actually populated on the destination, and forward every other
 * filter/page parameter unchanged.
 */
export async function GET(request: Request): Promise<NextResponse> {
  const incoming = new URL(request.url);
  const destination = new URL('/products', incoming.origin);

  incoming.searchParams.forEach((value, key) => {
    if (key === 'q') {
      if (!destination.searchParams.has('search')) {
        destination.searchParams.set('search', value);
      }
      return;
    }
    destination.searchParams.append(key, value);
  });

  return NextResponse.redirect(destination, 308);
}
