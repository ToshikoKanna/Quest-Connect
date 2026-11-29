'use client'
// components/community/community-card.tsx

import Link from 'next/link'
import type { Community } from '@/types'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { StarCounter, ReputationBar } from '@/components/ui/star-counter'
import { getTierEmoji, getTierBg, getTierColor, categoryEmoji, formatDistance, cn } from '@/lib/utils'

interface CommunityCardProps {
  community: Community
  featured?: boolean
}

export function CommunityCard ({ community: c, featured }: CommunityCardProps) {
  const tierEmoji = getTierEmoji(c.reputationTier)
  const tierBg    = getTierBg(c.reputationTier)
  const tierColor = getTierColor(c.reputationTier)

  return (
    <Link href={`/community/${c.id}`} className="block group">
      <Card hover className="overflow-hidden h-full flex flex-col">
        {/* Cover gradient header */}
        <div className={cn('relative h-24 bg-gradient-to-br flex items-center justify-center', c.coverGradient)}>
          <span className="text-5xl filter drop-shadow-lg">{c.avatarEmoji}</span>
          {featured && (
            <span className="absolute top-2 right-2 text-xs font-bold bg-yellow-500/90 text-yellow-900 px-2 py-0.5 rounded-full">
              ⭐ Featured
            </span>
          )}
          {/* Distance pill */}
          <span className="absolute bottom-2 left-3 text-xs bg-black/40 backdrop-blur-sm text-white/80 px-2 py-0.5 rounded-full">
            📍 {formatDistance(c.location.distanceKm)}
          </span>
        </div>

        <div className="p-4 flex flex-col flex-1 gap-3">
          {/* Title & tier */}
          <div>
            <div className="flex items-start justify-between gap-2 mb-1">
              <h3 className="font-bold text-white text-base leading-tight group-hover:text-brand-300 transition-colors line-clamp-1">
                {c.name}
              </h3>
              <span className={cn('text-xs font-semibold px-2 py-0.5 rounded-full border flex-shrink-0', tierBg, tierColor)}>
                {tierEmoji} {c.reputationTier}
              </span>
            </div>
            <p className="text-xs text-white/50 line-clamp-1">{c.tagline}</p>
          </div>

          {/* Category + location */}
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="outline" className="text-[11px]">
              {categoryEmoji(c.category)} {c.category}
            </Badge>
            <span className="text-xs text-white/40">{c.location.city}</span>
          </div>

          {/* Stats row */}
          <div className="flex items-center gap-4 text-sm">
            <StarCounter count={c.totalStars} size="sm" />
            <span className="text-white/50 text-xs">
              👥 {c.memberCount} members
            </span>
            {c.activeQuestCount > 0 && (
              <span className="text-xs text-brand-300">
                🗡️ {c.activeQuestCount} quests
              </span>
            )}
          </div>

          {/* Reputation bar */}
          <ReputationBar score={c.reputationScore} tier={c.reputationTier} />

          {/* Tags */}
          <div className="flex flex-wrap gap-1 mt-auto">
            {c.tags.slice(0, 3).map(tag => (
              <span key={tag} className="text-[10px] px-1.5 py-0.5 rounded bg-white/5 text-white/40">
                #{tag}
              </span>
            ))}
          </div>
        </div>
      </Card>
    </Link>
  )
}
