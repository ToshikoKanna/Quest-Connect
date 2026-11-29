'use client'
// components/ai/simulator-toggle.tsx – Judge/Demo mode toggle

import { useAppStore } from '@/hooks/use-app-store'
import type { SimulatorMode } from '@/lib/hybrid-ai'

export function SimulatorToggle () {
  const { state, dispatch } = useAppStore()
  const mode = state.simulatorMode

  const options: { value: SimulatorMode; label: string; icon: string; desc: string }[] = [
    { value: 'auto',          icon: '🔀', label: 'Auto (Hybrid)', desc: 'Prefer on-device, cloud fallback' },
    { value: 'force-ondevice',icon: '⚡', label: 'Force On-Device', desc: 'Force Gemini Nano (Chrome only)' },
    { value: 'force-cloud',   icon: '☁️', label: 'Force Cloud',    desc: 'Force Gemini 2.5 Flash cloud' },
  ]

  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-4">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-lg">🧪</span>
        <div>
          <p className="text-sm font-semibold text-white">Judge / Demo Simulator</p>
          <p className="text-xs text-white/50">Switch AI inference mode to test hybrid routing</p>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-2">
        {options.map(opt => (
          <button
            key={opt.value}
            onClick={() => dispatch({ type: 'SET_SIMULATOR', payload: opt.value })}
            className={`flex items-center gap-3 p-3 rounded-lg border text-left transition-all ${
              mode === opt.value
                ? 'border-brand-500/60 bg-brand-600/20 text-white'
                : 'border-white/10 bg-transparent text-white/60 hover:bg-white/5 hover:text-white/80'
            }`}
          >
            <span className="text-xl">{opt.icon}</span>
            <div>
              <p className="text-sm font-medium">{opt.label}</p>
              <p className="text-xs opacity-60">{opt.desc}</p>
            </div>
            {mode === opt.value && (
              <span className="ml-auto text-brand-400 text-xs font-bold">ACTIVE</span>
            )}
          </button>
        ))}
      </div>
    </div>
  )
}
