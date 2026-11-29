'use client'
// app/community/[id]/page.tsx – Community detail page

import { notFound } from 'next/navigation'
import Link from 'next/link'
import { use } from 'react'
import { useAppStore } from '@/hooks/use-app-store'
import { QuestCard } from '@/components/quest/quest-card'
import { StarCounter, ReputationBar } from '@/components/ui/star-counter'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { FeatureBQuestGenerator } from '@/components/ai/feature-b-quest-generator'
import { FeatureDSubmissionVerifier } from '@/components/ai/feature-d-submission-verifier'
import { getTierEmoji, getTierBg, getTierColor, categoryEmoji, formatDistance, cn } from '@/lib/utils'

interface PageProps {
  params: Promise<{ id: string }>
}

export default function CommunityDetailPage ({ params }: PageProps) {
  const { id } = use(params)
  const { state, dispatch } = useAppStore()

  const community = state.communities.find(c => c.id === id)
  if (!community && state.seeded) notFound()

  const quests = state.quests.filter(q => q.communityId === id)

  if (!community) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-4">
        <span className="text-6xl">🗺️</span>
        <h2 className="text-2xl font-bold text-white">Community not found</h2>
        <p className="text-white/50">Load the demo data first or check the community ID.</p>
        <Button onClick={() => dispatch({ type: 'SEED_DATA' })}>🌱 Load Demo Data</Button>
      </div>
    )
  }

  const tierEmoji = getTierEmoji(community.reputationTier)
  const tierBg    = getTierBg(community.reputationTier)
  const tierColor = getTierColor(community.reputationTier)

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">

      {/* Back link */}
      <Link href="/discover" className="inline-flex items-center gap-2 text-sm text-white/50 hover:text-white transition-colors">
        ← Back to Discover
      </Link>

      {/* ── Hero Banner ── */}
      <div className={`relative rounded-3xl overflow-hidden h-48 bg-gradient-to-br flex items-end ${community.coverGradient}`}>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-8xl filter drop-shadow-2xl animate-float">{community.avatarEmoji}</span>
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <div className="relative z-10 p-6 w-full">
          <div className="flex items-end justify-between">
            <div>
              <h1 className="text-3xl font-black text-white drop-shadow-lg">{community.name}</h1>
              <p className="text-white/80 text-sm">{community.tagline}</p>
            </div>
            <span className={cn('text-sm font-bold px-3 py-1.5 rounded-xl border', tierBg, tierColor)}>
              {tierEmoji} {community.reputationTier} Guild
            </span>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">

        {/* ── Main column ── */}
        <div className="lg:col-span-2 space-y-8">

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: 'Total Stars', value: <StarCounter count={community.totalStars} size="md" /> },
              { label: 'Members',     value: <span className="text-white font-bold">👥 {community.memberCount}</span> },
              { label: 'Active Quests',value: <span className="text-brand-300 font-bold">⚔️ {quests.filter(q => q.status === 'open').length}</span> },
              { label: 'Distance',    value: <span className="text-white font-bold">📍 {formatDistance(community.location.distanceKm)}</span> },
            ].map(stat => (
              <Card key={stat.label} className="p-4 text-center">
                <div className="text-sm mb-1">{stat.value}</div>
                <div className="text-xs text-white/40">{stat.label}</div>
              </Card>
            ))}
          </div>

          {/* Description */}
          <Card>
            <CardContent className="pt-5">
              <h2 className="font-bold text-white mb-3">About This Community</h2>
              <p className="text-sm text-white/70 leading-relaxed">{community.description}</p>
              <div className="flex flex-wrap gap-1.5 mt-4">
                {community.tags.map(tag => (
                  <span key={tag} className="text-xs px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-white/50">
                    #{tag}
                  </span>
                ))}
              </div>
              <div className="mt-4 text-sm text-white/50">
                <span className="mr-3">📍 {community.location.address}, {community.location.city}</span>
                <span>Owner: <span className="text-white/70">{community.ownerName}</span></span>
              </div>
            </CardContent>
          </Card>

          {/* Quest Board */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-black text-white">⚔️ Quest Board</h2>
              <Badge variant="default">{quests.length} Quests</Badge>
            </div>

            {quests.length === 0 ? (
              <Card className="p-8 text-center">
                <p className="text-white/40 text-sm">No quests yet. Be the first to create one!</p>
              </Card>
            ) : (
              <div className="grid sm:grid-cols-2 gap-4">
                {quests.map(q => (
                  <QuestCard
                    key={q.id}
                    quest={q}
                    onAccept={id => dispatch({ type: 'NOTIFY', payload: `⚔️ Quest accepted! Good luck with "${q.title}"` })}
                    onSubmit={id => dispatch({ type: 'NOTIFY', payload: `📝 Submission recorded for "${q.title}"` })}
                  />
                ))}
              </div>
            )}
          </div>

          {/* AI Feature D – Submission Verifier */}
          <Card>
            <CardContent className="pt-5">
              <FeatureDSubmissionVerifier
                questTitle={quests[0]?.title}
                onReviewed={summary => dispatch({ type: 'NOTIFY', payload: '🤖 AI review complete! Check the result above.' })}
              />
            </CardContent>
          </Card>
        </div>

        {/* ── Sidebar ── */}
        <div className="space-y-6">

          {/* Reputation */}
          <Card>
            <CardContent className="pt-5 space-y-4">
              <h3 className="font-bold text-white">🏅 Reputation</h3>
              <ReputationBar score={community.reputationScore} tier={community.reputationTier} />
              <div className="text-xs text-white/40 text-center">
                {community.reputationScore >= 90
                  ? 'Legendary status approaching! 🔥'
                  : community.reputationScore >= 70
                  ? 'Strong reputation — keep completing quests!'
                  : 'Complete more quests to grow your reputation.'}
              </div>
            </CardContent>
          </Card>

          {/* Leaderboard placeholder */}
          <Card>
            <CardContent className="pt-5">
              <h3 className="font-bold text-white mb-3">🏆 Top Members</h3>
              <div className="space-y-3">
                {[
                  { name: 'Alex Chen',   stars: 2340, rank: 1 },
                  { name: 'Maya Patel',  stars: 1890, rank: 2 },
                  { name: 'Jordan Lee',  stars: 1540, rank: 3 },
                ].map(m => (
                  <div key={m.name} className="flex items-center gap-3">
                    <span className="text-sm font-bold text-white/40 w-5">#{m.rank}</span>
                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-brand-600 to-purple-600 flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
                      {m.name[0]}
                    </div>
                    <span className="flex-1 text-sm text-white/80 truncate">{m.name}</span>
                    <StarCounter count={m.stars} size="sm" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* AI Feature B – Quest Generator (owner panel) */}
          <Card>
            <CardContent className="pt-5">
              <FeatureBQuestGenerator
                communityId={community.id}
                communityName={community.name}
                onQuestCreated={(title, desc, stars) => {
                  dispatch({ type: 'NOTIFY', payload: `✨ AI Quest "${title}" generated! Review and publish it.` })
                }}
              />
            </CardContent>
          </Card>

          {/* Join button */}
          <Button
            className="w-full"
            size="lg"
            onClick={() => dispatch({ type: 'NOTIFY', payload: `🎉 You joined ${community.name}! Check the Quest Board to get started.` })}
          >
            🗡️ Join This Community
          </Button>
        </div>
      </div>
    </div>
  )
}
