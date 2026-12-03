import { generateSitemaps, renderSitemapIndex } from '@/lib/sitemap';

export const revalidate = 86_400;

/**
 * `/sitemap.xml` is only an index: it lists the chunk files, not individual
 * URLs. Chunk 0 holds the non-product routes; chunks 1..N hold product URLs.
 */
export async function GET(): Promise<Response> {
  const ids = generateSitemaps().map(({ id }) => id);
  const body = renderSitemapIndex(ids, new Date().toISOString());

  return new Response(body, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=3600',
    },
  });
}
