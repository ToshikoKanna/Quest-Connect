'use client'
// app/discover/page.tsx – Community discovery page with filters + AI features

import { useState } from 'react'
import { useAppStore, useFilteredCommunities } from '@/hooks/use-app-store'
import { CommunityCard } from '@/components/community/community-card'
import { Button } from '@/components/ui/button'
import { SimulatorToggle } from '@/components/ai/simulator-toggle'
import { FeatureAMatcher } from '@/components/ai/feature-a-matcher'
import { FeatureCNLPSearch } from '@/components/ai/feature-c-nlp-search'
import type { CommunityCategory } from '@/types'

const CATEGORIES: (CommunityCategory | 'All')[] = [
  'All',
  'Tech & Indie Hackers',
  'Outdoor & Sports',
  'Creative Arts',
  'Social Impact',
  'Board Games',
]

const DISTANCE_OPTIONS = [1, 2, 5, 10, 20, 50]

export default function DiscoverPage () {
  const { state, dispatch } = useAppStore()
  const communities = useFilteredCommunities()
  const [showAIPanel, setShowAIPanel] = useState(false)
  const [activeAITab, setActiveAITab] = useState<'matcher' | 'nlp'>('nlp')

  function setFilter (key: string, value: any) {
    dispatch({ type: 'SET_FILTERS', payload: { [key]: value } })
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex flex-col lg:flex-row gap-8">

        {/* ── Sidebar Filters ── */}
        <aside className="lg:w-72 flex-shrink-0 space-y-6">
          <div>
            <h1 className="text-2xl font-black text-white mb-1">🗺️ Discover</h1>
            <p className="text-sm text-white/50">Off-campus communities near you</p>
          </div>

          {!state.seeded && (
            <button
              onClick={() => dispatch({ type: 'SEED_DATA' })}
              className="w-full py-3 rounded-xl border-2 border-dashed border-brand-500/40 text-brand-300 text-sm font-semibold hover:bg-brand-600/10 transition-all"
            >
              🌱 Load Demo Communities
            </button>
          )}

          {/* Search */}
          <div>
            <label className="block text-xs text-white/50 mb-2 font-medium uppercase tracking-wide">Search</label>
            <input
              value={state.filters.search}
              onChange={e => setFilter('search', e.target.value)}
              placeholder="Community name, tag…"
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-brand-500/50"
            />
          </div>

          {/* Category */}
          <div>
            <label className="block text-xs text-white/50 mb-2 font-medium uppercase tracking-wide">Category</label>
            <div className="space-y-1">
              {CATEGORIES.map(cat => (
                <button
                  key={cat}
                  onClick={() => setFilter('category', cat)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all ${
                    state.filters.category === cat
                      ? 'bg-brand-600/30 text-brand-300 border border-brand-500/40'
                      : 'text-white/60 hover:bg-white/5 hover:text-white/80'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Distance */}
          <div>
            <label className="block text-xs text-white/50 mb-2 font-medium uppercase tracking-wide">
              Max Distance: {state.filters.maxDistance} km
            </label>
            <div className="flex flex-wrap gap-2">
              {DISTANCE_OPTIONS.map(d => (
                <button
                  key={d}
                  onClick={() => setFilter('maxDistance', d)}
                  className={`px-3 py-1 rounded-full text-xs border transition-all ${
                    state.filters.maxDistance === d
                      ? 'bg-brand-600/30 text-brand-300 border-brand-500/40'
                      : 'border-white/10 text-white/50 hover:border-white/20'
                  }`}
                >
                  {d} km
                </button>
              ))}
            </div>
          </div>

          {/* Sort */}
          <div>
            <label className="block text-xs text-white/50 mb-2 font-medium uppercase tracking-wide">Sort By</label>
            <select
              value={state.filters.sortBy}
              onChange={e => setFilter('sortBy', e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-brand-500/50"
            >
              <option value="distance">📍 Nearest First</option>
              <option value="stars">⭐ Most Stars</option>
              <option value="members">👥 Most Members</option>
              <option value="reputation">🏅 Best Reputation</option>
            </select>
          </div>

          {/* AI Panel toggle */}
          <Button
            variant={showAIPanel ? 'ai' : 'outline'}
            className="w-full"
            onClick={() => setShowAIPanel(p => !p)}
          >
            🤖 {showAIPanel ? 'Hide' : 'Show'} AI Features
          </Button>

          {showAIPanel && (
            <div className="space-y-4">
              <div className="flex border border-white/10 rounded-lg overflow-hidden">
                {(['nlp', 'matcher'] as const).map(tab => (
                  <button
                    key={tab}
                    onClick={() => setActiveAITab(tab)}
                    className={`flex-1 py-2 text-xs font-medium transition-all ${
                      activeAITab === tab
                        ? 'bg-brand-600/30 text-brand-300'
                        : 'text-white/50 hover:text-white/70'
                    }`}
                  >
                    {tab === 'nlp' ? '💬 NLP Search' : '🔒 Private Match'}
                  </button>
                ))}
              </div>
              {activeAITab === 'nlp' ? <FeatureCNLPSearch /> : <FeatureAMatcher />}
            </div>
          )}

          <SimulatorToggle />
        </aside>

        {/* ── Community Grid ── */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-5">
            <p className="text-white/60 text-sm">
              {communities.length} {communities.length === 1 ? 'community' : 'communities'} found
            </p>
          </div>

          {communities.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
              <span className="text-6xl">🗺️</span>
              <h3 className="text-xl font-bold text-white">No communities found</h3>
              <p className="text-white/50 text-sm max-w-sm">
                {state.seeded
                  ? 'Try adjusting your filters or expanding the distance.'
                  : 'Load the demo data to explore 6 vibrant off-campus communities.'}
              </p>
              {!state.seeded && (
                <Button onClick={() => dispatch({ type: 'SEED_DATA' })}>
                  🌱 Load Demo Data
                </Button>
              )}
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {communities.map(c => (
                <CommunityCard key={c.id} community={c} featured={c.featured} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
