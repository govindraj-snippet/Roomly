import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import '../styles/globals.css'
import { Footer } from '@/components/Footer'
import { ThemeProvider } from '@/components/ThemeProvider'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'),
  title: 'Roomly - Find Your Perfect Roommate | Smart Roommate Matching',
  description: 'Find compatible roommates based on lifestyle preferences, budget, and location. Smart matching algorithm for hassle-free roommate search.',
  keywords: ['roommate', 'flatmate', 'shared living', 'roommate finder', 'roommate search', 'accommodation'],
  authors: [{ name: 'Roomly Team' }],
  openGraph: {
    title: 'Roomly - Find Your Perfect Roommate',
    description: 'Smart roommate matching based on lifestyle compatibility',
    type: 'website',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Roomly - Find Your Perfect Roommate',
    description: 'Smart roommate matching based on lifestyle compatibility',
  },
  robots: {
    index: true,
    follow: true,
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider>
          {children}
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  )
}
