// lib/utils.ts – shared utilities

import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import type { ReputationTier } from '@/types'

export function cn (...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getReputationTierFromStars (stars: number): ReputationTier {
  if (stars >= 50_000) return 'Legendary'
  if (stars >= 20_000) return 'Diamond'
  if (stars >= 10_000) return 'Gold'
  if (stars >= 4_000)  return 'Silver'
  return 'Bronze'
}

export function getTierColor (tier: ReputationTier): string {
  switch (tier) {
    case 'Legendary': return 'text-purple-400'
    case 'Diamond':   return 'text-cyan-400'
    case 'Gold':      return 'text-yellow-400'
    case 'Silver':    return 'text-slate-300'
    case 'Bronze':    return 'text-amber-600'
  }
}

export function getTierBg (tier: ReputationTier): string {
  switch (tier) {
    case 'Legendary': return 'bg-purple-500/20 border-purple-500/40'
    case 'Diamond':   return 'bg-cyan-500/20 border-cyan-500/40'
    case 'Gold':      return 'bg-yellow-500/20 border-yellow-500/40'
    case 'Silver':    return 'bg-slate-500/20 border-slate-500/40'
    case 'Bronze':    return 'bg-amber-700/20 border-amber-700/40'
  }
}

export function getTierEmoji (tier: ReputationTier): string {
  switch (tier) {
    case 'Legendary': return '👑'
    case 'Diamond':   return '💎'
    case 'Gold':      return '🥇'
    case 'Silver':    return '🥈'
    case 'Bronze':    return '🥉'
  }
}

export function getDifficultyColor (difficulty: string): string {
  switch (difficulty) {
    case 'Beginner':     return 'text-green-400 bg-green-500/20 border-green-500/40'
    case 'Intermediate': return 'text-yellow-400 bg-yellow-500/20 border-yellow-500/40'
    case 'Advanced':     return 'text-orange-400 bg-orange-500/20 border-orange-500/40'
    case 'Legendary':    return 'text-purple-400 bg-purple-500/20 border-purple-500/40'
    default:             return 'text-slate-400 bg-slate-500/20 border-slate-500/40'
  }
}

export function formatStars (n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000)     return `${(n / 1_000).toFixed(1)}K`
  return String(n)
}

export function formatDistance (km: number): string {
  if (km < 1) return `${Math.round(km * 1000)}m`
  return `${km.toFixed(1)} km`
}

export function timeAgo (isoDate: string): string {
  const diff = Date.now() - new Date(isoDate).getTime()
  const mins  = Math.floor(diff / 60_000)
  const hours = Math.floor(diff / 3_600_000)
  const days  = Math.floor(diff / 86_400_000)
  if (mins  < 60)  return `${mins}m ago`
  if (hours < 24)  return `${hours}h ago`
  return `${days}d ago`
}

export function categoryEmoji (category: string): string {
  const map: Record<string, string> = {
    'Tech & Indie Hackers': '💻',
    'Outdoor & Sports':     '🏔️',
    'Creative Arts':        '🎨',
    'Social Impact':        '🌍',
    'Board Games':          '🎲',
    'Music & Performance':  '🎵',
    'Science & Research':   '🔬',
    'Entrepreneurship':     '🚀',
  }
  return map[category] ?? '🌟'
}
