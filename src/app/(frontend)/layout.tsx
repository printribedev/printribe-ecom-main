import type { Metadata } from 'next'

import { Analytics } from '@vercel/analytics/next'
import { ConsentManager } from '@/components/Consent/ConsentManager'
import { cn } from '@/utilities/ui'
import { Inter } from 'next/font/google'
import React from 'react'

import { HelpButton } from '@/components/Contact/HelpButton'
import { Footer } from '@/Footer/Component'
import { Header } from '@/Header/Component'
import { Providers } from '@/providers'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'

import './globals.css'
import { getServerSideURL } from '@/utilities/getURL'

// Body text: Inter. Headings use General Sans, loaded below from Fontshare (see --font-display in globals.css).
const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' })

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // The site is light-only: the theme is fixed instead of following the visitor's system setting.
    <html className={cn(inter.variable)} data-theme="light" lang="en" suppressHydrationWarning>
      <head>
        <link href="https://api.fontshare.com" rel="preconnect" crossOrigin="anonymous" />
        <link
          href="https://api.fontshare.com/v2/css?f[]=general-sans@500,600&display=swap"
          rel="stylesheet"
        />
        <link href="/favicon.ico" rel="icon" sizes="16x16 32x32 48x48" />
        <link href="/icon.png" rel="icon" type="image/png" sizes="512x512" />
        <link href="/apple-touch-icon.png" rel="apple-touch-icon" sizes="180x180" />
      </head>
      <body>
        <Providers>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <HelpButton />
        </Providers>
        {/* Visitor counts, shown in the Vercel dashboard under Analytics. Needs Web Analytics switched on for the project there. */}
        <ConsentManager />
        <Analytics />
      </body>
    </html>
  )
}

export const metadata: Metadata = {
  metadataBase: new URL(getServerSideURL()),
  title: 'Printribe',
  description: 'Custom apparel and accessories, made right and delivered on time.',
  openGraph: mergeOpenGraph(),
  twitter: {
    card: 'summary_large_image',
  },
}
