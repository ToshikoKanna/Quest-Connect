'use client'
// app/profile/page.tsx – User profile / star tracker

import { useAppStore } from '@/hooks/use-app-store'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { StarCounter, ReputationBar } from '@/components/ui/star-counter'
import { SimulatorToggle } from '@/components/ai/simulator-toggle'
import { FeatureAMatcher } from '@/components/ai/feature-a-matcher'
import { getTierEmoji, getTierBg, getTierColor, getReputationTierFromStars, cn } from '@/lib/utils'

const DEMO_USER = {
  displayName:  'Guest Explorer',
  email:        'guest@questconnect.app',
  totalStars:   1250,
  questsCompleted: 8,
  joinedCommunities: 3,
  interests:    ['robotics', 'hiking', 'sustainability'],
}

export default function ProfilePage () {
  const { state, dispatch } = useAppStore()
  const user = state.user

  const displayStars = user?.totalStars ?? DEMO_USER.totalStars
  const tier = getReputationTierFromStars(displayStars)
  const tierEmoji = getTierEmoji(tier)
  const tierBg    = getTierBg(tier)
  const tierColor = getTierColor(tier)

  // Calculate progress to next tier
  const tierThresholds = [0, 4000, 10000, 20000, 50000]
  const tierNames      = ['Bronze', 'Silver', 'Gold', 'Diamond', 'Legendary']
  const currentIdx     = tierNames.indexOf(tier)
  const nextThreshold  = tierThresholds[currentIdx + 1] ?? 50000
  const prevThreshold  = tierThresholds[currentIdx] ?? 0
  const progress       = Math.min(100, ((displayStars - prevThreshold) / (nextThreshold - prevThreshold)) * 100)

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
      <h1 className="text-3xl font-black text-white">👤 My Profile</h1>

      <div className="grid md:grid-cols-3 gap-6">

        {/* ── Profile card ── */}
        <div className="md:col-span-1 space-y-5">
          <Card glow>
            <CardContent className="pt-6 text-center space-y-4">
              <div className="relative inline-block">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-brand-600 to-purple-600 flex items-center justify-center text-3xl font-black text-white mx-auto">
                  G
                </div>
                <span className="absolute -bottom-1 -right-1 text-xl">{tierEmoji}</span>
              </div>
              <div>
                <h2 className="text-xl font-black text-white">{user?.displayName ?? DEMO_USER.displayName}</h2>
                <p className="text-sm text-white/50">{user?.email ?? DEMO_USER.email}</p>
              </div>

              <div className={cn('inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-sm font-semibold', tierBg, tierColor)}>
                {tierEmoji} {tier} Explorer
              </div>

              <StarCounter count={displayStars} size="xl" label="Stars" />

              {/* Progress to next tier */}
              {currentIdx < tierNames.length - 1 && (
                <div className="w-full text-left space-y-1">
                  <div className="flex justify-between text-xs text-white/50">
                    <span>{tier}</span>
                    <span>{tierNames[currentIdx + 1]}</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-brand-500 to-purple-500 transition-all duration-700"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <p className="text-[10px] text-white/40 text-center">
                    {(nextThreshold - displayStars).toLocaleString()} ⭐ to {tierNames[currentIdx + 1]}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Quests Done', value: DEMO_USER.questsCompleted, icon: '✅' },
              { label: 'Communities', value: DEMO_USER.joinedCommunities, icon: '🏘️' },
            ].map(s => (
              <Card key={s.label} className="p-4 text-center">
                <div className="text-2xl">{s.icon}</div>
                <div className="text-xl font-black text-white mt-1">{s.value}</div>
                <div className="text-xs text-white/40">{s.label}</div>
              </Card>
            ))}
          </div>

          {/* Sign In / Demo notice */}
          <Card className="p-4 text-center border-dashed border-brand-500/30">
            <p className="text-xs text-white/50 mb-3">
              Connect your account to save progress permanently
            </p>
            <Button
              className="w-full"
              variant="outline"
              onClick={() => dispatch({ type: 'NOTIFY', payload: '🔐 Firebase Auth integration ready — connect your .env.local to enable sign-in.' })}
            >
              Sign In with Google
            </Button>
          </Card>
        </div>

        {/* ── Right column ── */}
        <div className="md:col-span-2 space-y-6">

          {/* Interests & AI Matcher */}
          <Card>
            <CardContent className="pt-5">
              <div className="mb-4">
                <h3 className="font-bold text-white mb-1">My Interests</h3>
                <div className="flex flex-wrap gap-2">
                  {DEMO_USER.interests.map(i => (
                    <span key={i} className="text-sm px-3 py-1 rounded-full bg-brand-600/20 border border-brand-500/30 text-brand-300">
                      {i}
                    </span>
                  ))}
                  <button className="text-sm px-3 py-1 rounded-full border border-dashed border-white/20 text-white/40 hover:border-white/40 transition-all">
                    + Add
                  </button>
                </div>
              </div>
              <FeatureAMatcher />
            </CardContent>
          </Card>

          {/* Quest history */}
          <Card>
            <CardContent className="pt-5">
              <h3 className="font-bold text-white mb-4">Recent Quest Activity</h3>
              <div className="space-y-3">
                {[
                  { title: 'Complete the City Park 10K Loop', stars: 50, community: 'Trail Runners', status: '✅ Completed' },
                  { title: 'Teach a Newcomer to Play Catan',  stars: 40, community: 'Strategy Guild',status: '✅ Completed' },
                  { title: 'Build a Weekend Mini-Project',    stars: 75, community: 'Robotics Hub',  status: '⏳ In Progress' },
                ].map(a => (
                  <div key={a.title} className="flex items-center gap-4 p-3 rounded-lg bg-white/5 border border-white/5">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white truncate">{a.title}</p>
                      <p className="text-xs text-white/40">{a.community} · {a.status}</p>
                    </div>
                    <StarCounter count={a.stars} size="sm" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Simulator */}
          <SimulatorToggle />
        </div>
      </div>
    </div>
  )
}
