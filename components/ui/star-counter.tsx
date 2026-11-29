// components/ui/star-counter.tsx
import { cn } from '@/lib/utils'
import { formatStars } from '@/lib/utils'

interface StarCounterProps {
  count:     number
  size?:     'sm' | 'md' | 'lg' | 'xl'
  animated?: boolean
  className?: string
  label?:    string
}

export function StarCounter ({ count, size = 'md', animated, className, label }: StarCounterProps) {
  const sizes = { sm: 'text-sm', md: 'text-base', lg: 'text-xl', xl: 'text-3xl font-bold' }
  const starSizes = { sm: 'text-sm', md: 'text-base', lg: 'text-xl', xl: 'text-2xl' }

  return (
    <span className={cn('inline-flex items-center gap-1', sizes[size], className)}>
      <span className={cn(starSizes[size], animated && 'animate-bounce-slow')}>⭐</span>
      <span className="font-semibold text-yellow-300">{formatStars(count)}</span>
      {label && <span className="text-white/50 text-xs ml-0.5">{label}</span>}
    </span>
  )
}

interface ReputationBarProps {
  score:    number  // 0–100
  tier:     string
  className?: string
}

export function ReputationBar ({ score, tier, className }: ReputationBarProps) {
  const tierColors: Record<string, string> = {
    Bronze:    'from-amber-700 to-amber-500',
    Silver:    'from-slate-400 to-slate-300',
    Gold:      'from-yellow-500 to-amber-400',
    Diamond:   'from-cyan-500 to-blue-400',
    Legendary: 'from-purple-500 to-pink-500',
  }
  const gradient = tierColors[tier] ?? 'from-brand-600 to-purple-500'

  return (
    <div className={cn('w-full', className)}>
      <div className="flex justify-between text-xs text-white/50 mb-1">
        <span>Reputation</span>
        <span>{score}/100</span>
      </div>
      <div className="h-1.5 w-full rounded-full bg-white/10">
        <div
          className={cn('h-full rounded-full bg-gradient-to-r transition-all duration-700', gradient)}
          style={{ width: `${score}%` }}
        />
      </div>
    </div>
  )
}
