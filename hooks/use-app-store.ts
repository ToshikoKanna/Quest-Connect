'use client'
// hooks/use-app-store.ts – lightweight global state with React context

import React, { createContext, useContext, useReducer, type ReactNode } from 'react'
import type { Community, Quest, UserProfile, DiscoverFilters } from '@/types'
import type { SimulatorMode } from '@/lib/hybrid-ai'
import { SEED_COMMUNITIES, SEED_QUESTS } from '@/lib/seed-data'

// ─── State shape ──────────────────────────────────────────────────────────────
interface AppState {
  communities:    Community[]
  quests:         Quest[]
  user:           UserProfile | null
  seeded:         boolean
  simulatorMode:  SimulatorMode
  filters:        DiscoverFilters
  loading:        boolean
  notification:   string | null
}

const DEFAULT_FILTERS: DiscoverFilters = {
  search:        '',
  category:      'All',
  maxDistance:   10,
  minStars:      0,
  minReputation: 'Any',
  sortBy:        'distance',
}

const INITIAL_STATE: AppState = {
  communities:   [],
  quests:        [],
  user:          null,
  seeded:        false,
  simulatorMode: 'auto',
  filters:       DEFAULT_FILTERS,
  loading:       false,
  notification:  null,
}

// ─── Actions ──────────────────────────────────────────────────────────────────
type Action =
  | { type: 'SET_COMMUNITIES'; payload: Community[] }
  | { type: 'SET_QUESTS';      payload: Quest[] }
  | { type: 'SET_USER';        payload: UserProfile | null }
  | { type: 'SEED_DATA' }
  | { type: 'SET_SIMULATOR';   payload: SimulatorMode }
  | { type: 'SET_FILTERS';     payload: Partial<DiscoverFilters> }
  | { type: 'SET_LOADING';     payload: boolean }
  | { type: 'NOTIFY';          payload: string | null }
  | { type: 'ADD_COMMUNITY';   payload: Community }
  | { type: 'ADD_QUEST';       payload: Quest }

function reducer (state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'SET_COMMUNITIES': return { ...state, communities: action.payload }
    case 'SET_QUESTS':      return { ...state, quests:      action.payload }
    case 'SET_USER':        return { ...state, user:        action.payload }
    case 'SET_SIMULATOR':   return { ...state, simulatorMode: action.payload }
    case 'SET_LOADING':     return { ...state, loading:     action.payload }
    case 'NOTIFY':          return { ...state, notification: action.payload }
    case 'SET_FILTERS':     return { ...state, filters: { ...state.filters, ...action.payload } }
    case 'ADD_COMMUNITY':   return { ...state, communities: [action.payload, ...state.communities] }
    case 'ADD_QUEST':       return { ...state, quests: [action.payload, ...state.quests] }

    case 'SEED_DATA': {
      if (state.seeded) return state
      const communities: Community[] = SEED_COMMUNITIES.map((c, i) => ({
        ...c,
        id: `seed-community-${i}`,
      }))
      const quests: Quest[] = SEED_QUESTS.map((q, i) => ({
        ...q,
        id:          `seed-quest-${i}`,
        communityId: q.communityId.replace('__seed_community_', 'seed-community-'),
      }))
      return { ...state, communities, quests, seeded: true }
    }

    default: return state
  }
}

// ─── Context ──────────────────────────────────────────────────────────────────
interface AppContextValue {
  state:    AppState
  dispatch: React.Dispatch<Action>
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider ({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, INITIAL_STATE)
  return React.createElement(AppContext.Provider, { value: { state, dispatch } }, children)
}

export function useAppStore () {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useAppStore must be used within AppProvider')
  return ctx
}

export function useFilteredCommunities () {
  const { state } = useAppStore()
  const { communities, filters } = state

  return communities.filter(c => {
    if (filters.search) {
      const q = filters.search.toLowerCase()
      if (!c.name.toLowerCase().includes(q) &&
          !c.tagline.toLowerCase().includes(q) &&
          !c.tags.some(t => t.toLowerCase().includes(q))) return false
    }
    if (filters.category !== 'All' && c.category !== filters.category) return false
    if (c.location.distanceKm > filters.maxDistance) return false
    if (c.totalStars < filters.minStars) return false
    return true
  }).sort((a, b) => {
    switch (filters.sortBy) {
      case 'stars':      return b.totalStars - a.totalStars
      case 'members':    return b.memberCount - a.memberCount
      case 'reputation': return b.reputationScore - a.reputationScore
      default:           return a.location.distanceKm - b.location.distanceKm
    }
  })
}
