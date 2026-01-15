import type { Metadata, Viewport } from 'next'
import { AuthProvider } from '@/lib/auth-context'
import { NotificationProvider } from '@/lib/notification-context'
import { ProgressProvider } from '@/lib/progress-context'
import CookieConsent from '@/components/CookieConsent'
import ServiceWorkerUnregister from '@/components/ServiceWorkerUnregister'
import { AppDownloadModal } from '@/components/AppDownloadModal'
import './globals.css'

export const metadata: Metadata = {
  title: "KJ's Player",
  description: 'Watch movies and TV shows together with friends',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: "KJ's Player",
  },
}

export const viewport: Viewport = {
  themeColor: '#e50914',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <meta name="mobile-web-app-capable" content="yes" />
        <link rel="icon" href="/icons/logo.png" />
        <link rel="apple-touch-icon" href="/icons/logo.png" />
      </head>
      <body className="min-h-screen bg-background antialiased">
        <AuthProvider>
          <NotificationProvider>
            <ProgressProvider>
              <ServiceWorkerUnregister />
              {children}
              <AppDownloadModal />
              <CookieConsent />
            </ProgressProvider>
          </NotificationProvider>
        </AuthProvider>
      </body>
    </html>
  )
}
