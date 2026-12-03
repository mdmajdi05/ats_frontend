import { generateSitemaps, renderUrlset, routesForChunk } from '@/lib/sitemap';

export const revalidate = 86_400;

// 200+ chunks are rendered on request; pre-building every XML file would add
// hundreds of megabytes to the standalone deployment for no crawl benefit.
export const dynamic = 'force-dynamic';

/**
 * Serves one sitemap chunk: `/sitemap/0.xml` holds the non-product routes,
 * `/sitemap/1.xml` … `/sitemap/N.xml` hold product URLs (10,000 each).
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<Response> {
  const { id: rawId } = await params;
  const id = Number(rawId.replace(/\.xml$/i, ''));

  const valid = Number.isInteger(id) && generateSitemaps().some((chunk) => chunk.id === id);
  if (!valid) {
    return new Response('Not Found', { status: 404 });
  }

  const body = renderUrlset(routesForChunk(id));

  return new Response(body, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=3600',
    },
  });
}
