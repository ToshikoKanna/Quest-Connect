// app/api/seed/route.ts – Server-side seeding endpoint for Firestore

import { NextResponse } from 'next/server'
import { SEED_COMMUNITIES, SEED_QUESTS } from '@/lib/seed-data'

export async function POST () {
  try {
    // Dynamic import to avoid Firebase initializing on the edge
    const { initializeApp, getApps, getApp } = await import('firebase/app')
    const { getFirestore, collection, addDoc, getDocs, deleteDoc } = await import('firebase/firestore')

    const firebaseConfig = {
      apiKey:            process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
      authDomain:        process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
      projectId:         process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
      storageBucket:     process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
      appId:             process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
    }

    const app = getApps().length ? getApp() : initializeApp(firebaseConfig, 'seed-app')
    const db  = getFirestore(app)

    // Clear existing seed data
    const commSnap = await getDocs(collection(db, 'communities'))
    await Promise.all(commSnap.docs.map(d => deleteDoc(d.ref)))

    // Insert communities
    const communityIds: string[] = []
    for (const c of SEED_COMMUNITIES) {
      const ref = await addDoc(collection(db, 'communities'), {
        ...c,
        createdAt: new Date().toISOString(),
      })
      communityIds.push(ref.id)
    }

    // Insert quests with real community IDs
    const questSnap = await getDocs(collection(db, 'quests'))
    await Promise.all(questSnap.docs.map(d => deleteDoc(d.ref)))

    for (const q of SEED_QUESTS) {
      const idx = parseInt(q.communityId.replace('__seed_community_', ''))
      const realId = communityIds[idx] ?? communityIds[0]
      await addDoc(collection(db, 'quests'), {
        ...q,
        communityId: realId,
        createdAt:   new Date().toISOString(),
      })
    }

    return NextResponse.json({
      success:     true,
      communities: communityIds.length,
      quests:      SEED_QUESTS.length,
      message:     `Seeded ${communityIds.length} communities and ${SEED_QUESTS.length} quests into Firestore.`,
    })
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
