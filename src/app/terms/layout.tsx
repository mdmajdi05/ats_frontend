import type { Metadata } from 'next';
import { seoMeta } from '@/lib/seo';

export const metadata: Metadata = seoMeta({
  title: 'Terms & Conditions — Sales & Export',
  description:
    'AeroTurbineSpare terms and conditions for gas turbine spare parts procurement, sales, returns, and EAR & ITAR export compliance.',
  path: '/terms',
  ogDescription:
    'AeroTurbineSpare terms and conditions for gas turbine parts procurement and EAR & ITAR export compliance.',
});

export default function TermsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
