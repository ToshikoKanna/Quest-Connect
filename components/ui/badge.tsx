// components/ui/badge.tsx
import { cn } from '@/lib/utils'

interface BadgeProps {
  children: React.ReactNode
  variant?: 'default' | 'outline' | 'ai-ondevice' | 'ai-cloud' | 'gold' | 'silver' | 'bronze'
  className?: string
}

export function Badge ({ children, variant = 'default', className }: BadgeProps) {
  const variants = {
    default:      'bg-brand-600/20 text-brand-300 border border-brand-500/40',
    outline:      'border border-white/20 text-white/70 bg-transparent',
    'ai-ondevice':'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-semibold',
    'ai-cloud':   'bg-sky-500/20 text-sky-300 border border-sky-500/40 font-semibold',
    gold:         'bg-yellow-500/20 text-yellow-300 border border-yellow-500/40',
    silver:       'bg-slate-500/20 text-slate-300 border border-slate-500/40',
    bronze:       'bg-amber-700/20 text-amber-400 border border-amber-700/40',
  }
  return (
    <span className={cn('inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs', variants[variant], className)}>
      {children}
    </span>
  )
}
