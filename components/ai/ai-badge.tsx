'use client'
// components/ai/ai-badge.tsx – Shows on-device vs cloud source badge

import { type InferenceSource } from '@/lib/hybrid-ai'
import { cn } from '@/lib/utils'

interface AIBadgeProps {
  source:    InferenceSource | null
  model?:    string
  className?: string
  size?:     'sm' | 'md'
}

export function AIBadge ({ source, model, className, size = 'md' }: AIBadgeProps) {
  if (!source) return null

  const isOnDevice = source === 'on-device'
  const isUnknown  = source === 'unknown'

  return (
    <span className={cn(
      'inline-flex items-center gap-1.5 rounded-full border font-semibold',
      size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-xs',
      isOnDevice
        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50'
        : isUnknown
        ? 'bg-slate-500/20 text-slate-300 border-slate-500/50'
        : 'bg-sky-500/20 text-sky-300 border-sky-500/50',
      className,
    )}>
      {isOnDevice
        ? <><span>⚡</span> On-Device (Gemini Nano)</>
        : isUnknown
        ? <><span>❓</span> Inference Source Unknown</>
        : <><span>☁️</span> Cloud Fallback (Gemini)</>
      }
      {model && !isUnknown && (
        <span className="opacity-60 text-[10px]">· {model}</span>
      )}
    </span>
  )
}

interface AIResultBoxProps {
  result:    string
  source:    InferenceSource | null
  model?:    string
  loading?:  boolean
  title?:    string
  className?: string
}

export function AIResultBox ({ result, source, model, loading, title, className }: AIResultBoxProps) {
  return (
    <div className={cn('rounded-xl border border-white/10 bg-white/5 overflow-hidden', className)}>
      <div className="flex items-center justify-between px-4 py-2 border-b border-white/10 bg-white/5">
        <span className="text-xs text-white/50 font-medium">{title ?? 'AI Response'}</span>
        <AIBadge source={source} model={model} size="sm" />
      </div>
      <div className="p-4">
        {loading ? (
          <div className="space-y-2 animate-pulse">
            <div className="h-3 bg-white/10 rounded w-3/4" />
            <div className="h-3 bg-white/10 rounded w-full" />
            <div className="h-3 bg-white/10 rounded w-5/6" />
          </div>
        ) : (
          <p className="text-sm text-white/80 whitespace-pre-wrap leading-relaxed">{result}</p>
        )}
      </div>
    </div>
  )
}
