'use client'
// components/ai/feature-a-matcher.tsx – Private On-Device Community Matcher

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { AIResultBox } from '@/components/ai/ai-badge'
import { useAppStore } from '@/hooks/use-app-store'
import { matchCommunities, type InferenceSource } from '@/lib/hybrid-ai'

export function FeatureAMatcher () {
  const { state } = useAppStore()
  const [interests, setInterests]   = useState('')
  const [campusGaps, setCampusGaps] = useState('')
  const [result, setResult]         = useState('')
  const [source, setSource]         = useState<InferenceSource | null>(null)
  const [model, setModel]           = useState<string>('')
  const [loading, setLoading]       = useState(false)
  const [error, setError]           = useState('')

  async function handleMatch () {
    if (!interests.trim()) return
    setLoading(true)
    setError('')
    try {
      const names = state.communities.map(c => c.name)
      const r = await matchCommunities(interests, campusGaps, names, state.simulatorMode)
      setResult(r.text)
      setSource(r.source)
      setModel(r.model)
    } catch (e: any) {
      setError(e?.message ?? 'AI inference failed. Check your Firebase config or try Cloud Fallback.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-1">
        <span className="text-xl">🔒</span>
        <div>
          <h3 className="font-bold text-white text-sm">Private On-Device Community Matcher</h3>
          <p className="text-xs text-white/50">Your interests stay on your device — Gemini Nano matches you locally.</p>
        </div>
      </div>

      <div className="space-y-3">
        <div>
          <label className="block text-xs text-white/60 mb-1">My interests & hobbies</label>
          <input
            value={interests}
            onChange={e => setInterests(e.target.value)}
            placeholder="e.g. robotics, hiking, game dev, sustainability…"
            className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-brand-500/50"
          />
        </div>
        <div>
          <label className="block text-xs text-white/60 mb-1">What my campus is missing</label>
          <input
            value={campusGaps}
            onChange={e => setCampusGaps(e.target.value)}
            placeholder="e.g. practical maker projects, outdoor activities…"
            className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-brand-500/50"
          />
        </div>
      </div>

      <Button onClick={handleMatch} loading={loading} variant="ai" className="w-full">
        🔍 Find My Communities (Private Match)
      </Button>

      {error && <p className="text-xs text-red-400">{error}</p>}

      {(result || loading) && (
        <AIResultBox
          title="Feature A — Community Match (Private)"
          result={result}
          source={source}
          model={model}
          loading={loading}
        />
      )}
    </div>
  )
}
