import { generateSitemaps, renderUrlset, routesForChunk } from '@/lib/sitemap';
import { unstable_cache } from 'next/cache';

const getChunk = unstable_cache(
  async (id: number) => renderUrlset(routesForChunk(id)),
  ['sitemap-chunk'],
  { revalidate: 86_400 },
);

export const revalidate = 86_400;

// 200+ chunks are rendered on request; pre-building every XML file would add
// hundreds of megabytes to the standalone deployment for no crawl benefit.
export const dynamic = 'force-dynamic';

/**
 * Serves one sitemap chunk: `/sitemap/0.xml` holds the non-product routes,
 * `/sitemap/1.xml` … `/sitemap/N.xml` hold product URLs (10,000 each).
 */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id: rawId } = await params;
  const id = Number(rawId.replace(/\.xml$/i, ''));
  if (!Number.isInteger(id) || !(generateSitemaps()).some((c) => c.id === id)) {
    return new Response('Not Found', { status: 404 });
  }
  try {
    const body = await getChunk(id);
    return new Response(body, {
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=3600',
      },
    });
  } catch (err) {
    console.error(`sitemap chunk ${id} failed`, err);
    return new Response('Server Error', { status: 500 });
  }
}
