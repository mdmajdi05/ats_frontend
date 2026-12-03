import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { withCountryMetadata } from '@/lib/country-seo';
import { seoMeta } from '@/lib/seo';

const baseMetadata = seoMeta({
  title: 'Request a Quote — Gas Turbine Parts',
  description: 'Request a quote for gas turbine, compressor and industrial spare parts. Share part numbers, quantities and delivery location for a targeted response.',
  path: '/rfq',
  noIndex: true,
});

export const generateMetadata = withCountryMetadata(baseMetadata, '/rfq');

export default async function CountryRfqPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const sp = await searchParams;
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(sp)) {
    if (Array.isArray(value)) value.forEach((v) => qs.append(key, v));
    else if (value !== undefined) qs.set(key, value);
  }
  const query = qs.toString();
  redirect(`/rfq${query ? `?${query}` : ''}`);
}