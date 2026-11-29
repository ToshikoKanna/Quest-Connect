'use client'
// app/page.tsx – Hero landing page

import Link from 'next/link'
import { useAppStore } from '@/hooks/use-app-store'
import { Button } from '@/components/ui/button'
import { StarCounter } from '@/components/ui/star-counter'
import { SimulatorToggle } from '@/components/ai/simulator-toggle'
import { FeatureCNLPSearch } from '@/components/ai/feature-c-nlp-search'
import { QuestCard } from '@/components/quest/quest-card'
import { CommunityCard } from '@/components/community/community-card'

const CATEGORIES = [
  { label: 'Tech & Indie Hackers' },
  { label: 'Outdoor & Sports' },
  { label: 'Creative Arts' },
  { label: 'Social Impact' },
  { label: 'Board Games' },
]

export default function HomePage () {
  const { state, dispatch } = useAppStore()

  const featuredCommunities = state.communities.filter(c => c.featured).slice(0, 3)
  const hotQuests           = state.quests.filter(q => q.status === 'open').slice(0, 3)
  const totalStars          = state.communities.reduce((s, c) => s + c.totalStars, 0)

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-16">

      {/* ── Hero ── */}
      <section className="text-center space-y-6 pt-8">
       

        <h1 className="text-5xl md:text-7xl font-black leading-tight">
          <span className="text-white">Find Your </span>
          <span className="text-gradient">Off-Campus</span>
          <br />
          <span className="text-white">Guild.</span>
        </h1>

        <p className="text-lg text-white/60 max-w-2xl mx-auto leading-relaxed">
          Discover vibrant local communities outside your university, complete real-world
          Quests, earn <strong className="text-yellow-300">Stars</strong>, and boost
          your community&apos;s <strong className="text-brand-300">Reputation</strong> —
          all powered by{' '}
          <span className="text-emerald-400 font-semibold">Firebase AI Hybrid Inference</span>.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link href="/discover">
            <Button size="lg" variant="primary">
              Discover Communities
            </Button>
          </Link>
          {!state.seeded ? (
            <Button size="lg" variant="secondary" onClick={() => dispatch({ type: 'SEED_DATA' })}>
              Load Demo Data
            </Button>
          ) : (
            <span className="text-sm text-emerald-400 font-semibold">✓ Demo data loaded!</span>
          )}
        </div>

        {/* Stats bar */}
        {state.seeded && (
          <div className="flex flex-wrap justify-center gap-6 pt-4 text-sm">
            <div className="text-center">
              <div className="text-2xl font-black text-white">{state.communities.length}</div>
              <div className="text-white/50">Communities</div>
            </div>
            <div className="w-px bg-white/10 self-stretch hidden sm:block" />
            <div className="text-center">
              <StarCounter count={totalStars} size="lg" />
              <div className="text-white/50 text-xs mt-0.5">Total Stars Earned</div>
            </div>
            <div className="w-px bg-white/10 self-stretch hidden sm:block" />
            <div className="text-center">
              <div className="text-2xl font-black text-white">{state.quests.length}</div>
              <div className="text-white/50">Active Quests</div>
            </div>
          </div>
        )}
      </section>

      {/* ── Category chips ── */}
      <section>
        <div className="flex flex-wrap justify-center gap-3">
          {CATEGORIES.map(cat => (
            <Link
              key={cat.label}
              href={`/discover?category=${encodeURIComponent(cat.label)}`}
              className="flex items-center gap-2 px-4 py-2 rounded-full border border-white/10 bg-white/5 text-sm text-white/70 hover:border-brand-500/40 hover:bg-brand-600/10 hover:text-white transition-all"
            >
              {cat.label}
            </Link>
          ))}
        </div>
      </section>

      {/* ── Featured Communities ── */}
      {featuredCommunities.length > 0 && (
        <section className="space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-black text-white">Featured Communities</h2>
            <Link href="/discover" className="text-sm text-brand-400 hover:text-brand-300">
              View all →
            </Link>
          </div>
          <div className="grid md:grid-cols-3 gap-5">
            {featuredCommunities.map(c => (
              <CommunityCard key={c.id} community={c} featured />
            ))}
          </div>
        </section>
      )}

      {/* ── AI NLP Search Feature C ── */}
      <section className="space-y-5">
        <div>
          <h2 className="text-2xl font-black text-white">AI-Powered Discovery</h2>
          <p className="text-white/50 text-sm">Firebase Hybrid Inference — on-device Gemini Nano or cloud fallback</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/3 p-6">
          <FeatureCNLPSearch />
        </div>
      </section>

      {/* ── Hot Quests ── */}
      {hotQuests.length > 0 && (
        <section className="space-y-5">
          <h2 className="text-2xl font-black text-white">Hot Quests</h2>
          <div className="grid md:grid-cols-3 gap-5">
            {hotQuests.map(q => (
              <QuestCard key={q.id} quest={q} />
            ))}
          </div>
        </section>
      )}

      {/* ── How it works ── */}
      <section className="space-y-8">
        <h2 className="text-2xl font-black text-white text-center">How Quest Connect Works</h2>
        <div className="grid md:grid-cols-4 gap-5">
          {[
            { title: 'Discover', desc: 'Find off-campus communities near you using AI-powered search.' },
            { title: 'Accept Quests', desc: 'Join communities and tackle real-world or skill-based challenges.' },
            { title: 'Earn Stars', desc: 'Complete quests to earn Stars for yourself and your community.' },
            { title: 'Build Reputation', desc: 'Boost your community\'s public tier from Bronze all the way to Legendary.' },
          ].map((step, i) => (
            <div key={step.title} className="rounded-2xl border border-white/10 bg-white/5 p-6 text-center space-y-3">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full border border-brand-500/40 bg-brand-600/10 text-brand-300 font-black">
                {i + 1}
              </div>
              <h3 className="font-bold text-white">{step.title}</h3>
              <p className="text-sm text-white/50">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Judge Panel ── */}
      <section className="space-y-5">
        <div>
          <h2 className="text-2xl font-black text-white">Judge / Demo Controls</h2>
          <p className="text-white/50 text-sm">Switch between hybrid AI inference modes to verify on-device vs. cloud routing</p>
        </div>
        <div className="max-w-sm">
          <SimulatorToggle />
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-white/10 pt-8 pb-6 text-center space-y-2">
        <p className="text-white/40 text-sm">
          Built for <span className="text-brand-400 font-semibold">#BuildHybridAI 2026 Hackathon</span>
          {' '}· Powered by Firebase AI Logic Hybrid Inference (Gemini Nano + Cloud Fallback)
        </p>
        <p className="text-white/25 text-xs">Apache 2.0 License · Quest Connect 2026</p>
      </footer>
    </div>
  )
}