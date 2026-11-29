'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import Script from 'next/script'
import React, { useEffect, useState } from 'react'

import {
  clearAnalyticsCookies,
  getConsent,
  isPrivatePage,
  OPEN_COOKIE_SETTINGS,
  saveConsent,
  type Consent,
} from '@/lib/consent'

// Set in Vercel > Settings > Environment Variables. If one is missing or malformed, that tool is simply not loaded.
const GA_ID = /^G-[A-Z0-9]{4,20}$/.test(process.env.NEXT_PUBLIC_GA_ID || '') ? process.env.NEXT_PUBLIC_GA_ID! : ''
const CLARITY_ID = /^[a-z0-9]{6,20}$/i.test(process.env.NEXT_PUBLIC_CLARITY_ID || '') ? process.env.NEXT_PUBLIC_CLARITY_ID! : ''

/**
 * The cookie banner, and the loader for Google Analytics and Microsoft Clarity.
 * Nothing from Google or Microsoft is loaded until the visitor presses Accept. Pages with private links are never tracked.
 */
export function ConsentManager() {
  const pathname = usePathname()
  const [consent, setConsent] = useState<Consent | null>(null)
  const [ready, setReady] = useState(false)
  const [open, setOpen] = useState(false)
  const [clarityOk, setClarityOk] = useState(false)

  // Read the saved choice once the page is in the browser. Show the banner if there is none.
  useEffect(() => {
    const saved = getConsent()
    setConsent(saved)
    setOpen(saved === null)
    setReady(true)
    const reopen = () => setOpen(true)
    window.addEventListener(OPEN_COOKIE_SETTINGS, reopen)
    return () => window.removeEventListener(OPEN_COOKIE_SETTINGS, reopen)
  }, [])

  // Keep the tools off private pages (order links, account, checkout, design-share links).
  useEffect(() => {
    if (consent !== 'granted') return
    const priv = isPrivatePage(pathname, window.location.search)
    if (GA_ID) (window as any)[`ga-disable-${GA_ID}`] = priv
    const clarity = (window as any).clarity
    if (priv) {
      if (typeof clarity === 'function') clarity('stop')
    } else {
      setClarityOk(true)
    }
  }, [consent, pathname])

  const choose = (value: Consent) => {
    const wasGranted = consent === 'granted'
    saveConsent(value)
    setConsent(value)
    setOpen(false)
    if (value === 'denied') {
      clearAnalyticsCookies()
      // Reload so any tool that is already running is removed from the page.
      if (wasGranted) window.location.reload()
    }
  }

  return (
    <>
      {ready && consent === 'granted' && GA_ID && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
          <Script id="ga-init" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window['ga-disable-${GA_ID}']=${isPrivatePage(pathname, typeof window === 'undefined' ? '' : window.location.search)};gtag('js',new Date());gtag('config','${GA_ID}',{anonymize_ip:true});`}
          </Script>
        </>
      )}
      {ready && consent === 'granted' && CLARITY_ID && clarityOk && (
        <Script id="clarity-init" strategy="afterInteractive">
          {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${CLARITY_ID}");`}
        </Script>
      )}

      {ready && open && (
        <div
          role="dialog"
          aria-label="Cookie choices"
          className="fixed inset-x-4 bottom-4 z-[60] rounded-2xl border border-border bg-white p-5 shadow-2xl sm:right-auto sm:max-w-md"
        >
          <p className="font-heading text-lg text-ink">Cookies</p>
          <p className="mt-2 text-[15px] leading-relaxed text-body">
            We use essential cookies to keep the site working. With your OK, we also use analytics cookies (Google Analytics and Microsoft
            Clarity) to see how the site is used and improve it. You can change your choice any time from &quot;Cookie settings&quot; in the
            footer. See our{' '}
            <Link href="/privacy" className="text-sky underline underline-offset-2">
              Privacy Policy
            </Link>
            .
          </p>
          <div className="mt-4 flex gap-3">
            <button
              type="button"
              onClick={() => choose('denied')}
              className="flex-1 rounded-full border border-ink px-5 py-2.5 text-[15px] font-medium text-ink hover:bg-ink hover:text-white"
            >
              Reject
            </button>
            <button
              type="button"
              onClick={() => choose('granted')}
              className="flex-1 rounded-full bg-ink px-5 py-2.5 text-[15px] font-medium text-white hover:bg-ink/85"
            >
              Accept
            </button>
          </div>
        </div>
      )}
    </>
  )
}
