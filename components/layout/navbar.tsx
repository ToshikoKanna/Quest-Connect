'use client'
// components/layout/navbar.tsx

import Link from 'next/link'
import { useAppStore } from '@/hooks/use-app-store'
import { OnDeviceBanner } from '@/components/ai/on-device-banner'
import { StarCounter } from '@/components/ui/star-counter'

export function Navbar () {
  const { state, dispatch } = useAppStore()

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-black/40 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-14">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <span className="text-2xl group-hover:animate-bounce-slow">🗺️</span>
            <span className="font-black text-lg bg-gradient-to-r from-brand-400 to-purple-400 bg-clip-text text-transparent">
              Quest Connect
            </span>
          </Link>

          {/* Nav links */}
          <nav className="hidden md:flex items-center gap-1">
            <Link href="/discover" className="px-3 py-1.5 text-sm text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-all">
              Discover
            </Link>
            <Link href="/profile" className="px-3 py-1.5 text-sm text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-all">
              Profile
            </Link>
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-3">
            {state.user && (
              <StarCounter count={state.user.totalStars} size="sm" />
            )}

            {/* Seed button */}
            {!state.seeded && (
              <button
                onClick={() => dispatch({ type: 'SEED_DATA' })}
                className="text-xs px-3 py-1.5 rounded-lg bg-brand-600/80 hover:bg-brand-600 text-white font-semibold transition-all border border-brand-500/50 shadow-lg shadow-brand-900/40"
              >
                🌱 Load Demo Data
              </button>
            )}
            {state.seeded && (
              <span className="text-xs text-emerald-400 font-semibold">✓ Demo Loaded</span>
            )}

            {/* User avatar placeholder */}
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-600 to-purple-600 flex items-center justify-center text-sm font-bold text-white">
              {state.user?.displayName?.[0] ?? 'G'}
            </div>
          </div>
        </div>

        {/* On-device AI banner below nav */}
        <div className="pb-2">
          <OnDeviceBanner />
        </div>
      </div>
    </header>
  )
}
