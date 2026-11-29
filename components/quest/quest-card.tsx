'use client'
// components/quest/quest-card.tsx

import type { Quest } from '@/types'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { StarCounter } from '@/components/ui/star-counter'
import { getDifficultyColor, cn } from '@/lib/utils'

interface QuestCardProps {
  quest:       Quest
  onAccept?:   (questId: string) => void
  onSubmit?:   (questId: string) => void
  onAIReview?: (quest: Quest) => void
  isOwner?:    boolean
  compact?:    boolean
}

export function QuestCard ({ quest: q, onAccept, onSubmit, onAIReview, isOwner, compact }: QuestCardProps) {
  const diffColor = getDifficultyColor(q.difficulty)
  const isOpen    = q.status === 'open'

  const timeLeft = q.expiresAt
    ? (() => {
        const diff = new Date(q.expiresAt).getTime() - Date.now()
        if (diff < 0) return 'Expired'
        const days = Math.floor(diff / 86_400_000)
        if (days > 0) return `${days}d left`
        const hrs = Math.floor(diff / 3_600_000)
        return `${hrs}h left`
      })()
    : 'No deadline'

  return (
    <Card className={cn('overflow-hidden', !compact && 'flex flex-col')}>
      <div className={cn('p-4', compact ? 'flex gap-3 items-start' : '')}>
        {compact && (
          <span className="text-2xl flex-shrink-0">{q.imageEmoji}</span>
        )}

        <div className="flex-1 min-w-0">
          <div className="flex items-start gap-2 justify-between mb-2">
            <div>
              {!compact && <span className="text-2xl block mb-1">{q.imageEmoji}</span>}
              <h3 className="font-bold text-white text-sm leading-tight">{q.title}</h3>
              {!compact && <p className="text-xs text-white/50 mt-1">{q.communityName}</p>}
            </div>
            <StarCounter count={q.starReward} size="sm" className="flex-shrink-0" />
          </div>

          {!compact && (
            <p className="text-xs text-white/60 mb-3 leading-relaxed line-clamp-2">{q.description}</p>
          )}

          <div className="flex items-center gap-2 flex-wrap">
            <span className={cn('text-[11px] px-2 py-0.5 rounded-full border', diffColor)}>
              {q.difficulty}
            </span>
            <span className={cn(
              'text-[11px] px-2 py-0.5 rounded-full border',
              isOpen
                ? 'text-green-400 bg-green-500/20 border-green-500/40'
                : 'text-white/40 bg-white/5 border-white/10'
            )}>
              {isOpen ? '🟢 Open' : '🔒 Closed'}
            </span>
            <span className="text-[10px] text-white/40">⏱ {timeLeft}</span>
          </div>

          {!compact && (
            <div className="flex items-center gap-3 mt-3 text-xs text-white/40">
              <span>✅ {q.completedCount} done</span>
              <span>⚔️ {q.acceptedCount} accepted</span>
            </div>
          )}
        </div>
      </div>

      {!compact && (
        <div className="px-4 pb-4 flex gap-2 flex-wrap">
          {isOpen && onAccept && (
            <Button size="sm" onClick={() => onAccept(q.id)} className="flex-1">
              ⚔️ Accept Quest
            </Button>
          )}
          {onSubmit && (
            <Button size="sm" variant="secondary" onClick={() => onSubmit(q.id)}>
              📝 Submit
            </Button>
          )}
          {isOwner && onAIReview && (
            <Button size="sm" variant="ai" onClick={() => onAIReview(q)}>
              🤖 AI Review
            </Button>
          )}
        </div>
      )}
    </Card>
  )
}
