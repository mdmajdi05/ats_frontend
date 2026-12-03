import type { Metadata } from 'next';
import { seoMeta } from '@/lib/seo';

export const metadata: Metadata = seoMeta({
  title: 'Gas Turbine Products',
  description: 'Search gas turbine and aerospace parts by manufacturer, platform, part number, NSN, or CAGE code. Pricing and availability are confirmed by quote.',
  path: '/products',
  keywords: 'aerospace product range, NSN parts search, CAGE code lookup, turbine product range, GE parts, Siemens parts, gas turbine spare parts, MRO product range, aviation parts distributor',
  ogDescription: 'Search gas turbine and aerospace parts by manufacturer, platform, part number, NSN, or CAGE code.',
});

export default function CatalogLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
