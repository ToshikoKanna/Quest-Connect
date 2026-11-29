// app/layout.tsx
import type { Metadata } from 'next'
import './globals.css'
import { AppProvider } from '@/hooks/use-app-store'
import { Navbar } from '@/components/layout/navbar'
import { NotificationToast } from '@/components/layout/notification-toast'

export const metadata: Metadata = {
  title:       'Quest Connect — Gamified Community Discovery',
  description: 'Discover local off-campus communities, complete real-world Quests, earn Stars, and level up your Reputation. Powered by Firebase AI Logic Hybrid Inference.',
  keywords:    ['community', 'gamification', 'quests', 'firebase', 'gemini', 'hybrid AI'],
  openGraph: {
    title:       'Quest Connect',
    description: 'Find your off-campus guild. Complete quests. Earn stars.',
    type:        'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased min-h-screen">
        <AppProvider>
          <Navbar />
          <main className="min-h-screen">
            {children}
          </main>
          <NotificationToast />
        </AppProvider>
      </body>
    </html>
  )
}
