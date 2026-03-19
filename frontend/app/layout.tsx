import type { Metadata } from 'next'
import './globals.css'
import { Footer } from '@/components/Footer'

export const metadata: Metadata = {
  title: 'LinkSnip — Beautiful URL Shortener',
  description: 'Shorten URLs with analytics, expiry, and custom codes',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#0f0f1a] bg-grid flex flex-col">
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -left-40 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl animate-pulse-slow" />
          <div className="absolute top-1/3 -right-40 w-80 h-80 bg-cyan-500/20 rounded-full blur-3xl animate-pulse-slow" style={{animationDelay: '2s'}} />
          <div className="absolute -bottom-40 left-1/3 w-96 h-96 bg-pink-500/15 rounded-full blur-3xl animate-pulse-slow" style={{animationDelay: '4s'}} />
        </div>
        <div className="relative z-10 flex flex-col flex-1">
          {children}
          <Footer />
        </div>
      </body>
    </html>
  )
}
