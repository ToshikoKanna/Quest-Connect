// components/ui/card.tsx
import { cn } from '@/lib/utils'

interface CardProps {
  children:  React.ReactNode
  className?: string
  hover?:    boolean
  glow?:     boolean
}

export function Card ({ children, className, hover, glow }: CardProps) {
  return (
    <div className={cn(
      'rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm',
      hover && 'transition-all duration-300 hover:border-brand-500/40 hover:bg-white/8 hover:shadow-lg hover:shadow-brand-900/20 hover:-translate-y-0.5 cursor-pointer',
      glow  && 'shadow-lg shadow-brand-900/30 border-brand-500/30',
      className,
    )}>
      {children}
    </div>
  )
}

export function CardHeader ({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn('p-5 pb-3', className)}>{children}</div>
}

export function CardContent ({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn('px-5 pb-5', className)}>{children}</div>
}
