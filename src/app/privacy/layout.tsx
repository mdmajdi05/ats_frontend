import type { Metadata } from 'next';
import { seoMeta } from '@/lib/seo';

export const metadata: Metadata = seoMeta({
  title: 'Privacy Policy & Data Protection',
  description:
    'Read the AeroTurbineSpare privacy policy covering data collection, EAR & ITAR export compliance, cookie usage, and how we protect your procurement and RFQ data.',
  path: '/privacy',
  ogDescription:
    'How AeroTurbineSpare collects, uses, and protects your data. GDPR compliant, EAR & ITAR export compliance.',
});

export default function PrivacyLayout({ children }: { children: React.ReactNode }) {
  return children;
}
