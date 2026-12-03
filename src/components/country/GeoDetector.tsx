'use client'

import { useEffect, useRef } from 'react'
import { useParams } from 'next/navigation'
import { useCountryStore } from '@/lib/country-store'
import { COUNTRY_CODES, DEFAULT_COUNTRY, COUNTRY_COOKIE } from '@/lib/countries'
import { detectCountryFromTimezone } from '@/lib/timezone-map'

/**
 * Keeps the selected country (currency/locale) in sync.
 *
 * SEO note: this component used to `router.replace()` visitors — including
 * Googlebot — to a different country URL based on timezone. That made every
 * canonical page look like a client-side redirect to a duplicate URL and
 * amplified the "Duplicate without user-selected canonical" report. We now
 * only sync the cookie/store; the canonical URL never changes.
 */
export default function GeoDetector({ children }: { children: React.ReactNode }) {
  const params = useParams()
  const { setCountry } = useCountryStore()
  const done = useRef(false)

  useEffect(() => {
    if (done.current) return
    done.current = true

    const currentCountry = (params?.country as string) || ''

    // Explicit country URL wins — respect it, but never redirect away from it.
    if (currentCountry && COUNTRY_CODES.includes(currentCountry)) {
      setCountry(currentCountry)
      writeCountryCookie(currentCountry)
      return
    }

    const cookieCountry = getCookie(COUNTRY_COOKIE)
    if (cookieCountry && COUNTRY_CODES.includes(cookieCountry)) {
      setCountry(cookieCountry)
      return
    }

    const detected = detectCountryFromTimezone()
    const target = detected && COUNTRY_CODES.includes(detected) ? detected : DEFAULT_COUNTRY
    setCountry(target)
    writeCountryCookie(target)
  }, [params, setCountry])

  return <>{children}</>
}

function writeCountryCookie(value: string) {
  document.cookie = `${COUNTRY_COOKIE}=${encodeURIComponent(value)};path=/;max-age=${365 * 24 * 60 * 60};sameSite=lax`
}

function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null
  const match = document.cookie.match(new RegExp(`(^| )${name}=([^;]+)`))
  return match ? decodeURIComponent(match[2]) : null
}
