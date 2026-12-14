import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Cormorant_Garamond, JetBrains_Mono } from 'next/font/google'
import { SITE_URL } from '@/lib/site'
import './globals.css'

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
})

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
})

const description =
  'Naiyya Thapa — independent builder and researcher in affective computing, emotion AI and privacy-first technology. Founder of SubtleSense.'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'NAIYYA.OS — A Mind in Progress', template: '%s — NAIYYA.OS' },
  description,
  authors: [{ name: 'Naiyya Thapa', url: 'https://github.com/jiwoo7' }],
  keywords: ['Naiyya Thapa', 'SubtleSense', 'affective computing', 'emotion AI', 'facial emotion recognition', 'algorithmic bias', 'portfolio'],
  openGraph: {
    type: 'website',
    siteName: 'NAIYYA.OS',
    title: 'NAIYYA.OS — A Mind in Progress',
    description,
    locale: 'en_IN',
  },
  twitter: { card: 'summary_large_image', title: 'NAIYYA.OS — A Mind in Progress', description },
  icons: {
    icon: [
      { url: '/icon-light-32x32.png', media: '(prefers-color-scheme: light)' },
      { url: '/icon-dark-32x32.png', media: '(prefers-color-scheme: dark)' },
      { url: '/icon.svg', type: 'image/svg+xml' },
    ],
    apple: '/apple-icon.png',
  },
}

const personJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Naiyya Thapa',
  email: 'mailto:naiyyathapa@gmail.com',
  address: { '@type': 'PostalAddress', addressLocality: 'Shimla', addressRegion: 'Himachal Pradesh', addressCountry: 'IN' },
  sameAs: [
    'https://github.com/jiwoo7',
    'https://www.linkedin.com/in/naiyya-thapa/',
    'https://devpost.com/jiwoo7',
    'https://naiyyathapa.substack.com/',
  ],
  knowsAbout: ['Affective computing', 'Emotion AI', 'Human-computer interaction', 'Computer vision'],
}

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#03070f',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${jetbrains.variable} bg-background`}
    >
      <body className="font-mono antialiased">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }} />
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
