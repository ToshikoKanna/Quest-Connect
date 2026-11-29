'use client'
// components/ai/feature-b-quest-generator.tsx – Hybrid Quest Generator

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { AIResultBox } from '@/components/ai/ai-badge'
import { useAppStore } from '@/hooks/use-app-store'
import { generateQuest, type InferenceSource } from '@/lib/hybrid-ai'

interface FeatureBQuestGeneratorProps {
  communityId?:   string
  communityName?: string
  onQuestCreated?: (title: string, description: string, stars: number) => void
}

export function FeatureBQuestGenerator ({ communityId, communityName, onQuestCreated }: FeatureBQuestGeneratorProps) {
  const { state } = useAppStore()
  const [goal, setGoal]       = useState('')
  const [result, setResult]   = useState('')
  const [source, setSource]   = useState<InferenceSource | null>(null)
  const [model, setModel]     = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')

  const name = communityName ?? 'My Community'

  async function handleGenerate () {
    if (!goal.trim()) return
    setLoading(true)
    setError('')
    try {
      const r = await generateQuest(goal, name, state.simulatorMode)
      setResult(r.text)
      setSource(r.source)
      setModel(r.model)
      // Simple parse: extract first line as title
      const lines = r.text.split('\n').filter(l => l.trim())
      const titleLine = lines.find(l => l.match(/quest name|name:/i)) ?? lines[0] ?? ''
      const title     = titleLine.replace(/^[^:]+:\s*/i, '').replace(/\*\*/g, '').trim()
      onQuestCreated?.(title, r.text, 75)
    } catch (e: any) {
      setError(e?.message ?? 'Quest generation failed.')
    } finally {
      setLoading(false)
    }
  }

  const isComplex = goal.length > 80

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-1">
        <div>
          <h3 className="font-bold text-white text-sm">Hybrid Quest Generator</h3>
          <p className="text-xs text-white/50">
            Short goals → on-device draft. Complex campaigns → cloud multi-step planner.
          </p>
        </div>
      </div>

      <div>
        <label className="block text-xs text-white/60 mb-1">Quest goal for <span className="text-brand-300">{name}</span></label>
        <textarea
          value={goal}
          onChange={e => setGoal(e.target.value)}
          rows={3}
          placeholder="e.g. increase beginner engagement this weekend…"
          className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-brand-500/50 resize-none"
        />
        {goal.length > 0 && (
          <p className="text-[10px] mt-1 text-white/40">
            {isComplex ? '☁️ Complex goal → Cloud Fallback will generate a multi-step campaign' : '⚡ Short goal → On-Device quick draft'}
          </p>
        )}
      </div>

      <Button onClick={handleGenerate} loading={loading} variant="ai" className="w-full">
        ✨ Generate Quest with AI
      </Button>

      {error && <p className="text-xs text-red-400">{error}</p>}

      {(result || loading) && (
        <AIResultBox
          title="Feature B — Quest Generator"
          result={result}
          source={source}
          model={model}
          loading={loading}
        />
      )}
    </div>
  )
}
