import type { Metadata } from 'next'
import { getCountry } from '@/lib/countries'
import { isCountryCode, isRewrittenCountryRequest, localizeCountryMetadata } from '@/lib/country-seo'
import GeoDetector from '@/components/country/GeoDetector'
import CountryServingStrip from '@/components/country/CountryServingStrip'
import { SITE_DEFAULT_TITLE, SITE_DESC } from '@/lib/constants'

const baseMetadata: Metadata = {
  title: SITE_DEFAULT_TITLE,
  description: SITE_DESC,
  keywords: [
    'gas turbine spare parts',
    'turbine parts supplier',
    'GE turbine parts',
    'Siemens turbine parts',
    'Rolls-Royce turbine parts',
    'NSN parts',
    'CAGE code parts',
    'AOG parts',
    'turbine parts RFQ',
  ],
  openGraph: {
    title: 'Gas Turbine Spare Parts Supplier',
    description:
      'Browse gas turbine spare parts by OEM, platform, and component family. Search by part number, NSN, CAGE, or turbine model.',
  },
  robots: { index: true, follow: true },
}

export async function generateMetadata({ params }: { params: Promise<{ country: string }> }): Promise<Metadata> {
  const { country } = await params
  if (!isCountryCode(country) || (await isRewrittenCountryRequest())) return baseMetadata

  // Every country URL is a real, indexable market page: self-canonical,
  // complete hreflang set, and a unique localized title/description.
  const cfg = getCountry(country)
  return localizeCountryMetadata(baseMetadata, country, '/', {
    descriptionTail: `Gas turbine spare parts, NSN and CAGE components sourced for customers in ${cfg.name}. Request availability, condition and lead time from the AeroTurbineSpare sales desk.`,
  })
}

export default async function CountryLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ country: string }>
}) {
  const { country } = await params

  return (
    <GeoDetector>
      <CountryServingStrip country={country} />
      {children}
    </GeoDetector>
  )
}
