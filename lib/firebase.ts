// lib/firebase.ts
// Quest Connect – Firebase initialization with App Check + AI Logic Hybrid

import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app'
import { getAuth, type Auth } from 'firebase/auth'
import { getFirestore, type Firestore } from 'firebase/firestore'
import {
  initializeAppCheck,
  ReCaptchaV3Provider,
  CustomProvider,
  type AppCheck,
} from 'firebase/app-check'

// ─── Firebase config ──────────────────────────────────────────────────────────
const firebaseConfig = {
  apiKey:            process.env.NEXT_PUBLIC_FIREBASE_API_KEY            ?? 'demo-key',
  authDomain:        process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN        ?? 'quest-connect-demo.firebaseapp.com',
  projectId:         process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID         ?? 'quest-connect-demo',
  storageBucket:     process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET     ?? 'quest-connect-demo.appspot.com',
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? '000000000000',
  appId:             process.env.NEXT_PUBLIC_FIREBASE_APP_ID              ?? '1:000000000000:web:000000000000',
}

// ─── Singleton initialisation ─────────────────────────────────────────────────
let app:   FirebaseApp
let auth:  Auth
let db:    Firestore
let appCheck: AppCheck | null = null

function initFirebase () {
  if (typeof window === 'undefined') return  // server-side: skip

  app  = getApps().length ? getApp() : initializeApp(firebaseConfig)
  auth = getAuth(app)
  db   = getFirestore(app)

  // ─── App Check ──────────────────────────────────────────────────────────────
  // In local/hackathon-judging mode use the debug token so no reCAPTCHA needed.
  const debugToken   = process.env.NEXT_PUBLIC_APP_CHECK_DEBUG_TOKEN
  const recaptchaKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY

  if (debugToken) {
    // Allow debug token for local dev & judging
    // @ts-expect-error – runtime debug property
    self.FIREBASE_APPCHECK_DEBUG_TOKEN = debugToken
  }

  try {
    if (recaptchaKey) {
      appCheck = initializeAppCheck(app, {
        provider: new ReCaptchaV3Provider(recaptchaKey),
        isTokenAutoRefreshEnabled: true,
      })
    } else {
      // Fallback: custom always-pass provider so the app still runs without reCAPTCHA
      appCheck = initializeAppCheck(app, {
        provider: new CustomProvider({
          getToken: async () => ({
            token:          debugToken ?? 'debug-token',
            expireTimeMillis: Date.now() + 3_600_000,
          }),
        }),
        isTokenAutoRefreshEnabled: true,
      })
    }
  } catch (e) {
    // Already initialized on HMR re-run
    console.debug('[AppCheck] Already initialized', e)
  }
}

if (typeof window !== 'undefined') {
  initFirebase()
}

export { app, auth, db, appCheck, firebaseConfig }
