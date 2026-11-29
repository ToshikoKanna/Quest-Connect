'use client'
// components/ai/feature-d-submission-verifier.tsx – On-Device Quest Submission Reviewer

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { AIResultBox } from '@/components/ai/ai-badge'
import { useAppStore } from '@/hooks/use-app-store'
import { summarizeSubmission, type InferenceSource } from '@/lib/hybrid-ai'

interface FeatureDSubmissionVerifierProps {
  questTitle?: string
  submission?: string
  onReviewed?: (summary: string) => void
}

export function FeatureDSubmissionVerifier ({ questTitle: initTitle, submission: initText, onReviewed }: FeatureDSubmissionVerifierProps) {
  const { state } = useAppStore()
  const [title, setTitle]   = useState(initTitle ?? '')
  const [text, setText]     = useState(initText ?? '')
  const [result, setResult] = useState('')
  const [source, setSource] = useState<InferenceSource | null>(null)
  const [model, setModel]   = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError]   = useState('')

  async function handleVerify () {
    if (!title.trim() || !text.trim()) return
    setLoading(true)
    setError('')
    try {
      const r = await summarizeSubmission(title, text, state.simulatorMode)
      setResult(r.text)
      setSource(r.source)
      setModel(r.model)
      onReviewed?.(r.text)
    } catch (e: any) {
      setError(e?.message ?? 'Submission review failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-1">
        <span className="text-xl">📋</span>
        <div>
          <h3 className="font-bold text-white text-sm">On-Device Submission Reviewer</h3>
          <p className="text-xs text-white/50">Summarize and verify quest submissions locally — no data leaves your device.</p>
        </div>
      </div>

      <div className="space-y-3">
        <div>
          <label className="block text-xs text-white/60 mb-1">Quest Title</label>
          <input
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="e.g. Build a Weekend Mini-Project"
            className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-brand-500/50"
          />
        </div>
        <div>
          <label className="block text-xs text-white/60 mb-1">Member&apos;s Submission Note</label>
          <textarea
            value={text}
            onChange={e => setText(e.target.value)}
            rows={4}
            placeholder="I built a Bluetooth-controlled LED matrix using Arduino. I 3D-printed the housing and demoed it at the Sunday showcase…"
            className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-brand-500/50 resize-none"
          />
        </div>
      </div>

      <Button onClick={handleVerify} loading={loading} variant="ai" className="w-full">
        🤖 Review Submission with AI
      </Button>

      {error && <p className="text-xs text-red-400">{error}</p>}

      {(result || loading) && (
        <AIResultBox
          title="Feature D — Submission Reviewer (On-Device)"
          result={result}
          source={source}
          model={model}
          loading={loading}
        />
      )}
    </div>
  )
}
