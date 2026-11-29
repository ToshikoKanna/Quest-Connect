// lib/firestore.ts – Firestore CRUD helpers for Quest Connect

import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  setDoc,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
  increment,
  writeBatch,
  type QueryConstraint,
} from 'firebase/firestore'
import { db } from './firebase'
import type {
  Community,
  Quest,
  QuestSubmission,
  UserProfile,
  DiscoverFilters,
} from '@/types'

// ─── Collection refs ──────────────────────────────────────────────────────────
export const communitiesRef  = () => collection(db, 'communities')
export const questsRef       = () => collection(db, 'quests')
export const submissionsRef  = () => collection(db, 'submissions')
export const usersRef        = () => collection(db, 'users')

// ─── Communities ──────────────────────────────────────────────────────────────
export async function getCommunities (filters?: Partial<DiscoverFilters>): Promise<Community[]> {
  const constraints: QueryConstraint[] = []

  if (filters?.category && filters.category !== 'All') {
    constraints.push(where('category', '==', filters.category))
  }

  const q = query(communitiesRef(), ...constraints, orderBy('totalStars', 'desc'), limit(50))
  const snap = await getDocs(q)
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Community))
}

export async function getCommunity (id: string): Promise<Community | null> {
  const snap = await getDoc(doc(db, 'communities', id))
  return snap.exists() ? ({ id: snap.id, ...snap.data() } as Community) : null
}

export async function createCommunity (data: Omit<Community, 'id' | 'createdAt'>): Promise<string> {
  const ref = await addDoc(communitiesRef(), { ...data, createdAt: serverTimestamp() })
  return ref.id
}

// ─── Quests ───────────────────────────────────────────────────────────────────
export async function getQuestsByCommunity (communityId: string): Promise<Quest[]> {
  const q = query(questsRef(), where('communityId', '==', communityId), orderBy('createdAt', 'desc'))
  const snap = await getDocs(q)
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Quest))
}

export async function getOpenQuests (communityId?: string): Promise<Quest[]> {
  const constraints: QueryConstraint[] = [where('status', '==', 'open')]
  if (communityId) constraints.push(where('communityId', '==', communityId))
  const q = query(questsRef(), ...constraints, orderBy('starReward', 'desc'), limit(20))
  const snap = await getDocs(q)
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Quest))
}

export async function createQuest (data: Omit<Quest, 'id' | 'createdAt'>): Promise<string> {
  const ref = await addDoc(questsRef(), { ...data, createdAt: serverTimestamp() })
  // bump community activeQuestCount
  await updateDoc(doc(db, 'communities', data.communityId), {
    activeQuestCount: increment(1),
  })
  return ref.id
}

// ─── Submissions ──────────────────────────────────────────────────────────────
export async function submitQuestCompletion (data: Omit<QuestSubmission, 'id' | 'submittedAt' | 'status' | 'starsAwarded'>): Promise<string> {
  const ref = await addDoc(submissionsRef(), {
    ...data,
    status:       'pending',
    starsAwarded: 0,
    submittedAt:  serverTimestamp(),
  })
  return ref.id
}

export async function approveSubmission (
  submissionId: string,
  questId:      string,
  communityId:  string,
  userId:       string,
  starsToAward: number,
): Promise<void> {
  const batch = writeBatch(db)

  // Update submission
  batch.update(doc(db, 'submissions', submissionId), {
    status:       'approved',
    starsAwarded: starsToAward,
    reviewedAt:   serverTimestamp(),
  })

  // Update user stars
  batch.update(doc(db, 'users', userId), {
    totalStars:        increment(starsToAward),
    completedQuests:   [],  // will be array-unioned separately
  })

  // Update community stars
  batch.update(doc(db, 'communities', communityId), {
    totalStars: increment(starsToAward),
  })

  await batch.commit()
}

// ─── Users ────────────────────────────────────────────────────────────────────
export async function getUserProfile (uid: string): Promise<UserProfile | null> {
  const snap = await getDoc(doc(db, 'users', uid))
  return snap.exists() ? ({ uid: snap.id, ...snap.data() } as UserProfile) : null
}

export async function upsertUserProfile (profile: Partial<UserProfile> & { uid: string }): Promise<void> {
  await setDoc(doc(db, 'users', profile.uid), profile, { merge: true })
}

// ─── Leaderboard ──────────────────────────────────────────────────────────────
export async function getLeaderboard (communityId?: string) {
  const q = query(usersRef(), orderBy('totalStars', 'desc'), limit(10))
  const snap = await getDocs(q)
  return snap.docs.map((d, i) => ({
    rank:            i + 1,
    userId:          d.id,
    userName:        d.data().displayName ?? 'Anonymous',
    userAvatar:      d.data().photoURL    ?? '',
    totalStars:      d.data().totalStars  ?? 0,
    questsCompleted: d.data().completedQuests?.length ?? 0,
    communities:     d.data().joinedCommunities ?? [],
  }))
}
