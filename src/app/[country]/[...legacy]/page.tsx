import { notFound, permanentRedirect } from 'next/navigation';
import { resolveLegacyPath } from '@/lib/legacy-redirect';

interface CountryLegacyPageProps {
  params: Promise<{ country: string; legacy: string[] }>;
}

/** Country-prefixed catch-all — mirrors the root legacy redirects. */
export default async function CountryLegacyPage({ params }: CountryLegacyPageProps) {
  const { legacy } = await params;
  const target = resolveLegacyPath(legacy);
  if (target) permanentRedirect(target);
  notFound();
}
