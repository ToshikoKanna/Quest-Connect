# 🗺️ Quest Connect

> **#BuildHybridAI 2026 Hackathon Entry** — Gamified Community Discovery powered by Firebase AI Logic Hybrid Inference

[![License](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](LICENSE)
[![Firebase](https://img.shields.io/badge/Firebase-11.x-orange.svg)](https://firebase.google.com/)
[![Next.js](https://img.shields.io/badge/Next.js-15-black.svg)](https://nextjs.org/)
[![Gemini Nano](https://img.shields.io/badge/Gemini%20Nano-On--Device-green.svg)](https://ai.google.dev/)

---

## 🎯 Concept

**Quest Connect** helps students and young adults discover **local, off-campus communities** near their location that aren't available inside their university.

Unlike standard meetup platforms:
- Community owners assign real-world or skill-based **Quests** to members
- Completing quests earns **Stars ⭐** for members
- Stars boost the community's public **Reputation Score** (Bronze → Silver → Gold → Diamond → Legendary)

---

## 🤖 Firebase AI Logic Hybrid Architecture

Quest Connect uses **Firebase AI Logic (`firebase/ai`)** with **Hybrid Inference Mode** to route AI tasks intelligently:

```
┌─────────────────────────────────────────────────────────────┐
│                    Firebase AI Logic SDK                      │
│                                                               │
│  User Request → getGenerativeModel({ mode: PREFER_ON_DEVICE})│
│                          │                                    │
│              ┌───────────┴────────────┐                      │
│              ▼                        ▼                       │
│    ⚡ On-Device                 ☁️ Cloud Fallback             │
│    Gemini Nano 4               Gemini 2.5 Flash               │
│    (Chrome built-in)           (Vertex AI / Firebase)         │
│    Private, offline-capable    Complex tasks, always works    │
└─────────────────────────────────────────────────────────────┘
```

### Inference Mode: `PREFER_ON_DEVICE`
- Uses Chrome's built-in Gemini Nano when available (zero API cost, private)
- Automatically falls back to Cloud Gemini 2.5 Flash when:
  - Chrome flags aren't enabled
  - Browser doesn't support on-device AI
  - Complex multi-step campaigns are requested

### AI Features

| Feature | Mode | Description |
|---------|------|-------------|
| **A — Private Matcher** | ⚡ On-Device Preferred | Matches student interests to communities privately, keeping data on-device |
| **B — Quest Generator** | 🔀 Hybrid (auto) | Short goals → on-device draft; Complex campaigns → cloud multi-step planner |
| **C — NLP Community Search** | 🔀 Hybrid | Natural language search ("Find an active robotics community near me") |
| **D — Submission Reviewer** | ⚡ On-Device Preferred | Summarizes quest submissions locally to help owners review faster |

Every AI response shows a visible **`⚡ On-Device (Gemini Nano)`** or **`☁️ Cloud Fallback (Gemini)`** badge so judges can verify real hybrid execution.

---

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- pnpm (or npm)
- Chrome 127+ (for on-device Gemini Nano)
- A Firebase project with Firestore enabled

### 1. Clone & Install

```bash
git clone https://github.com/your-username/quest-connect.git
cd quest-connect
pnpm install
```

### 2. Configure Firebase

```bash
cp .env.example .env.local
```

Edit `.env.local` with your Firebase project credentials:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id

# App Check debug token (for local dev & hackathon judging)
NEXT_PUBLIC_APP_CHECK_DEBUG_TOKEN=your-uuid-debug-token
```

### 3. Run Dev Server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000)

### 4. Load Demo Data

Click **"🌱 Load Demo Data"** in the navbar or on the homepage to instantly populate 6 vibrant communities and 7 quests for judges to explore.

To seed Firestore: `POST http://localhost:3000/api/seed`

---

## ⚡ Enable Chrome On-Device Gemini Nano

For the **best on-device AI experience**, enable these Chrome flags:

1. Open `chrome://flags`
2. Enable **`#optimization-guide-on-device-model`** → `Enabled BypassPerfRequirement`
3. Enable **`#prompt-api-for-gemini-nano`** → `Enabled`
4. Restart Chrome
5. Wait for model download at `chrome://components` (search "OptimizationGuide")

The **On-Device Readiness Banner** in the app header will confirm when Gemini Nano is active.

> **Without Chrome flags:** The app automatically uses Cloud Fallback (Gemini 2.5 Flash) — all AI features work normally.

---

## 🧪 Judge / Demo Simulator

Use the **Judge / Demo Simulator** panel (homepage or any page) to switch between:

| Mode | Description |
|------|-------------|
| 🔀 Auto (Hybrid) | Default — prefers on-device, falls back to cloud automatically |
| ⚡ Force On-Device | Forces Gemini Nano (shows what happens without cloud) |
| ☁️ Force Cloud | Forces Gemini 2.5 Flash cloud (always works) |

---

## 🏗️ Project Structure

```
quest-connect/
├── app/
│   ├── layout.tsx              # Root layout with AppProvider
│   ├── page.tsx                # Hero landing page
│   ├── discover/
│   │   └── page.tsx            # Community discovery + filters
│   ├── community/
│   │   └── [id]/
│   │       └── page.tsx        # Community detail + Quest Board
│   ├── profile/
│   │   └── page.tsx            # User profile + Star tracker
│   └── api/seed/
│       └── route.ts            # Firestore seed endpoint
├── components/
│   ├── ai/
│   │   ├── ai-badge.tsx        # On-device/cloud source badges
│   │   ├── simulator-toggle.tsx # Judge demo mode switcher
│   │   ├── on-device-banner.tsx # Chrome Gemini Nano readiness
│   │   ├── feature-a-matcher.tsx    # Private community matcher
│   │   ├── feature-b-quest-generator.tsx  # Hybrid quest creator
│   │   ├── feature-c-nlp-search.tsx      # NLP community search
│   │   └── feature-d-submission-verifier.tsx  # Submission reviewer
│   ├── community/
│   │   └── community-card.tsx  # Community listing card
│   ├── quest/
│   │   └── quest-card.tsx      # Quest listing card
│   ├── layout/
│   │   ├── navbar.tsx          # App header + on-device banner
│   │   └── notification-toast.tsx
│   └── ui/
│       ├── badge.tsx
│       ├── button.tsx
│       ├── card.tsx
│       └── star-counter.tsx    # Star display + reputation bar
├── hooks/
│   ├── use-app-store.ts        # Global state (React context + useReducer)
│   └── use-on-device-readiness.ts  # Chrome AI availability checker
├── lib/
│   ├── firebase.ts             # Firebase + App Check initialization
│   ├── hybrid-ai.ts            # Firebase AI Logic Hybrid wrapper (CORE)
│   ├── firestore.ts            # Firestore CRUD helpers
│   ├── seed-data.ts            # 6 communities + 7 quests demo data
│   └── utils.ts                # Shared utilities
├── types/
│   └── index.ts                # TypeScript data models
├── .env.example
├── .env.local                  # Your local Firebase config
├── LICENSE                     # Apache 2.0
└── README.md
```

---

## 🔐 Firebase App Check

App Check protects your backend with:
- **Production**: reCAPTCHA v3 (set `NEXT_PUBLIC_RECAPTCHA_SITE_KEY`)
- **Local Dev / Judging**: Debug token (set `NEXT_PUBLIC_APP_CHECK_DEBUG_TOKEN`)

The debug token is auto-registered via `self.FIREBASE_APPCHECK_DEBUG_TOKEN` so no reCAPTCHA challenge appears during local testing.

---

## 🏆 Gamification System

### Reputation Tiers

| Tier | Stars Required | Badge |
|------|---------------|-------|
| 🥉 Bronze | 0 — 3,999 ⭐ | Starting tier |
| 🥈 Silver | 4,000 — 9,999 ⭐ | Growing community |
| 🥇 Gold | 10,000 — 19,999 ⭐ | Established guild |
| 💎 Diamond | 20,000 — 49,999 ⭐ | Elite community |
| 👑 Legendary | 50,000+ ⭐ | Top-tier guild |

### Quest Difficulties

| Difficulty | Star Range |
|-----------|-----------|
| Beginner | 25–75 ⭐ |
| Intermediate | 75–150 ⭐ |
| Advanced | 150–300 ⭐ |
| Legendary | 300+ ⭐ |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Auth | Firebase Auth |
| Database | Firebase Firestore |
| Security | Firebase App Check |
| AI | Firebase AI Logic (`firebase/ai`) — Hybrid Inference |
| On-Device AI | Gemini Nano 4 (Chrome built-in) |
| Cloud AI | Gemini 2.5 Flash (via Firebase / Vertex AI) |

---

## 📄 License

Apache 2.0 — see [LICENSE](LICENSE)

---

*Built with ❤️ for the **#BuildHybridAI 2026 Hackathon***
#   Q u e s t - C o n n e c t  
 