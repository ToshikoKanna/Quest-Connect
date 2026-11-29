'use client'
// components/ai/feature-c-nlp-search.tsx – Conversational Community Search

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { AIResultBox } from '@/components/ai/ai-badge'
import { useAppStore } from '@/hooks/use-app-store'
import { naturalLanguageSearch, type InferenceSource } from '@/lib/hybrid-ai'

export function FeatureCNLPSearch () {
  const { state } = useAppStore()
  const [query, setQuery]   = useState('')
  const [result, setResult] = useState('')
  const [source, setSource] = useState<InferenceSource | null>(null)
  const [model, setModel]   = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError]   = useState('')

  const exampleQueries = [
    'Find an active robotics or maker community near me where I can earn stars fast',
    'Show me outdoor communities with beginner-friendly quests',
    'Which community has the most environmental impact projects?',
  ]

  async function handleSearch (q = query) {
    if (!q.trim()) return
    setQuery(q)
    setLoading(true)
    setError('')
    try {
      const communities = state.communities.map(c => ({
        name:     c.name,
        category: c.category,
        tags:     c.tags,
      }))
      const r = await naturalLanguageSearch(q, communities, state.simulatorMode)
      setResult(r.text)
      setSource(r.source)
      setModel(r.model)
    } catch (e: any) {
      setError(e?.message ?? 'Search failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-1">
        <span className="text-xl">💬</span>
        <div>
          <h3 className="font-bold text-white text-sm">Conversational Community Search</h3>
          <p className="text-xs text-white/50">Ask in natural language — hybrid AI finds the best communities for you.</p>
        </div>
      </div>

      <div>
        <label className="block text-xs text-white/60 mb-1">What are you looking for?</label>
        <div className="flex gap-2">
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSearch()}
            placeholder="Find me a community that…"
            className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-brand-500/50"
          />
          <Button onClick={() => handleSearch()} loading={loading} variant="ai" size="sm">
            Ask AI
          </Button>
        </div>
      </div>

      {/* Example chips */}
      <div className="flex flex-wrap gap-2">
        {exampleQueries.map(q => (
          <button
            key={q}
            onClick={() => handleSearch(q)}
            className="text-[11px] px-2.5 py-1 rounded-full border border-brand-500/30 text-brand-300 hover:bg-brand-600/20 transition-all text-left"
          >
            {q.length > 50 ? q.slice(0, 50) + '…' : q}
          </button>
        ))}
      </div>

      {error && <p className="text-xs text-red-400">{error}</p>}

      {(result || loading) && (
        <AIResultBox
          title="Feature C — NLP Community Search"
          result={result}
          source={source}
          model={model}
          loading={loading}
        />
      )}
    </div>
  )
}
