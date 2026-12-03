import { notFound, permanentRedirect } from 'next/navigation';
import { resolveLegacyPath } from '@/lib/legacy-redirect';

interface LegacyPageProps {
  params: Promise<{ legacy: string[] }>;
}

/**
 * Catch-all for old URLs that are not handled by a real route.
 * Known products/categories/brands get a 301 to their canonical page; old
 * `.html` part pages fall back to a product range search; everything else is a
 * genuine 404.
 */
export default async function LegacyPage({ params }: LegacyPageProps) {
  const { legacy } = await params;
  const target = resolveLegacyPath(legacy);
  if (target) permanentRedirect(target);
  notFound();
}
