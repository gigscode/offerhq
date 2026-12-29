import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Nunito } from 'next/font/google'
import './globals.css'

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.NODE_ENV === 'development' ? 'http://localhost:3000' : 'https://offerhq.vercel.app')

const nunito = Nunito({
  subsets: ['latin'],
  variable: '--font-nunito',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'Free Workbook: Turn What You Know Into a Paid Program | Olajide Igbalaye',
  description:
    'People already pay for your skill. Now build the offer. Download a free 27-page fillable workbook with an example under every exercise.',
  alternates: { canonical: '/' },
  openGraph: {
    title: 'People already pay for your skill. Now build the offer.',
    description:
      'A free 27-page fillable workbook for skilled people who want to turn what they know into a paid program.',
    url: '/',
    siteName: 'Olajide Igbalaye',
    type: 'website',
    images: [{ url: '/og-campaign.png', width: 1200, height: 630, alt: 'Free workbook by Olajide Igbalaye' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'People already pay for your skill. Now build the offer.',
    description:
      'A free 27-page fillable workbook for skilled people who want to turn what they know into a paid program.',
    images: ['/og-campaign.png'],
  },
  robots: { index: true, follow: true },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: '/apple-touch-icon.png',
  },
  manifest: '/site.webmanifest',
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#fafaf8',
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${nunito.variable} antialiased`}>
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
