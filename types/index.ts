// types/index.ts – Quest Connect data models

export type ReputationTier = 'Bronze' | 'Silver' | 'Gold' | 'Diamond' | 'Legendary'
export type QuestDifficulty = 'Beginner' | 'Intermediate' | 'Advanced' | 'Legendary'
export type QuestStatus     = 'open' | 'in-progress' | 'completed' | 'expired'
export type SubmissionStatus = 'pending' | 'approved' | 'rejected'

export type CommunityCategory =
  | 'Tech & Indie Hackers'
  | 'Outdoor & Sports'
  | 'Creative Arts'
  | 'Social Impact'
  | 'Board Games'
  | 'Music & Performance'
  | 'Science & Research'
  | 'Entrepreneurship'

// ─── Community ────────────────────────────────────────────────────────────────
export interface Community {
  id:            string
  name:          string
  tagline:       string
  description:   string
  category:      CommunityCategory
  tags:          string[]
  location: {
    address:    string
    city:       string
    lat:        number
    lng:        number
    distanceKm: number          // computed at query time
  }
  memberCount:  number
  totalStars:   number          // sum of all members' earned stars
  reputationTier: ReputationTier
  reputationScore: number       // 0–100 normalised
  ownerId:      string
  ownerName:    string
  avatarEmoji:  string          // e.g. "🤖"
  coverGradient: string         // Tailwind gradient classes
  activeQuestCount: number
  createdAt:    string          // ISO date
  featured:     boolean
}

// ─── Quest ────────────────────────────────────────────────────────────────────
export interface Quest {
  id:              string
  communityId:     string
  communityName:   string
  title:           string
  description:     string
  difficulty:      QuestDifficulty
  starReward:      number
  status:          QuestStatus
  expiresAt:       string | null   // ISO date
  acceptedCount:   number
  completedCount:  number
  createdAt:       string
  createdBy:       string          // ownerId
  milestones?:     QuestMilestone[]
  tags:            string[]
  imageEmoji:      string
}

export interface QuestMilestone {
  id:          string
  title:       string
  description: string
  starReward:  number
  completed:   boolean
}

// ─── Quest Submission ─────────────────────────────────────────────────────────
export interface QuestSubmission {
  id:           string
  questId:      string
  questTitle:   string
  communityId:  string
  userId:       string
  userName:     string
  userAvatar:   string
  note:         string
  status:       SubmissionStatus
  starsAwarded: number
  aiSummary?:   string
  submittedAt:  string
  reviewedAt?:  string
}

// ─── User / Member ────────────────────────────────────────────────────────────
export interface UserProfile {
  uid:          string
  displayName:  string
  email:        string
  photoURL:     string
  totalStars:   number
  reputationTier: ReputationTier
  joinedCommunities: string[]      // community IDs
  completedQuests:   string[]      // quest IDs
  interests:    string[]
  createdAt:    string
}

// ─── Leaderboard Entry ────────────────────────────────────────────────────────
export interface LeaderboardEntry {
  rank:        number
  userId:      string
  userName:    string
  userAvatar:  string
  totalStars:  number
  questsCompleted: number
  communities: string[]
}

// ─── Filter State ─────────────────────────────────────────────────────────────
export interface DiscoverFilters {
  search:       string
  category:     CommunityCategory | 'All'
  maxDistance:  number            // km
  minStars:     number
  minReputation: ReputationTier | 'Any'
  sortBy:       'distance' | 'stars' | 'members' | 'reputation'
}
