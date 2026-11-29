'use client'
// components/ai/on-device-banner.tsx – Chrome Gemini Nano readiness banner

import { useOnDeviceReadiness } from '@/hooks/use-on-device-readiness'
import { cn } from '@/lib/utils'

export function OnDeviceBanner () {
  const { readiness, checking, recheck } = useOnDeviceReadiness()

  // Jangan tampilkan apa pun saat mengecek atau saat Gemini Nano sudah siap
  if (checking || !readiness || readiness.available) return null

  const { flagsNeeded, statusLabel, statusDetail } = readiness

  const bgClass = flagsNeeded
    ? 'border-orange-500/30 bg-orange-500/10'
    : 'border-sky-500/30 bg-sky-500/10'

  const icon = flagsNeeded ? '⚠️' : '☁️'

  return (
    <div className={cn('rounded-lg border px-3 py-2 flex items-start gap-2 text-xs', bgClass)}>
      <span className="text-base mt-0.5 flex-shrink-0">{icon}</span>
      <div className="min-w-0 flex-1">
        <p className={cn('font-semibold', flagsNeeded ? 'text-orange-300' : 'text-sky-300')}>
          {statusLabel}
        </p>
        <p className="text-white/60 mt-0.5 leading-relaxed">{statusDetail}</p>
        {flagsNeeded && (
          <p className="text-orange-200/80 mt-1 font-mono text-[10px]">
            → chrome://flags/#prompt-api-for-gemini-nano
          </p>
        )}
      </div>
      <button onClick={recheck} className="flex-shrink-0 text-white/40 hover:text-white/70 transition-colors" title="Re-check">
        🔄
      </button>
    </div>
  )
}