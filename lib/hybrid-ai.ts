// lib/hybrid-ai.ts
// Quest Connect – Firebase AI Logic Hybrid Inference wrapper
// Routes to on-device Gemini Nano (Chrome) with automatic cloud fallback.

import { app as firebaseApp } from '@/lib/firebase'
import {
  getAI,
  getGenerativeModel,
  InferenceMode,
  type GenerativeModel,
  type AI,
} from 'firebase/ai'

// ─── Types ────────────────────────────────────────────────────────────────────
export type InferenceSource = 'on-device' | 'cloud' | 'unknown'

export interface HybridResult {
  text:   string
  source: InferenceSource
  model:  string
}

export type SimulatorMode = 'auto' | 'force-cloud' | 'force-ondevice'

// ─── Chrome On-Device AI Availability ────────────────────────────────────────
export interface OnDeviceReadiness {
  supported:    boolean
  available:    boolean
  needsUpdate:  boolean
  flagsNeeded:  boolean
  statusLabel:  string
  statusDetail: string
}

export async function checkOnDeviceReadiness (): Promise<OnDeviceReadiness> {
  if (typeof window === 'undefined') {
    return {
      supported: false, available: false, needsUpdate: false, flagsNeeded: false,
      statusLabel:  'Server-Side',
      statusDetail: 'On-device AI check only runs in the browser.',
    }
  }

  // API baru Chrome: LanguageModel global (bukan window.ai)
  const LM = (globalThis as any).LanguageModel

  if (!LM) {
    return {
      supported: false, available: false, needsUpdate: false, flagsNeeded: true,
      statusLabel:  'Chrome Flags Required',
      statusDetail: 'Use desktop Chrome (latest) and enable chrome://flags/#prompt-api-for-gemini-nano, then restart Chrome.',
    }
  }

  try {
    const status: string = await LM.availability({
      expectedInputs:  [{ type: 'text', languages: ['en'] }],
      expectedOutputs: [{ type: 'text', languages: ['en'] }],
    })

    if (status === 'available') {
      return {
        supported: true, available: true, needsUpdate: false, flagsNeeded: false,
        statusLabel:  'Gemini Nano Ready ✓',
        statusDetail: 'On-device inference is active. Firebase AI Logic will prefer Gemini Nano.',
      }
    }
    if (status === 'downloadable' || status === 'downloading') {
      return {
        supported: true, available: false, needsUpdate: true, flagsNeeded: false,
        statusLabel:  'Model Downloading…',
        statusDetail: `Availability: ${status}. Gemini Nano is not fully downloaded yet.`,
      }
    }
    return {
      supported: false, available: false, needsUpdate: false, flagsNeeded: false,
      statusLabel:  'On-Device Unavailable',
      statusDetail: 'This device/browser cannot run Gemini Nano. Cloud fallback will be used.',
    }
  } catch {
    return {
      supported: true, available: false, needsUpdate: false, flagsNeeded: false,
      statusLabel:  'API Error',
      statusDetail: 'Could not query Gemini Nano. Cloud fallback will be used.',
    }
  }
}

// ─── Singleton model factory ──────────────────────────────────────────────────
let _ai:    AI | null = null
let _model: GenerativeModel | null = null

function getHybridModel (simulatorMode: SimulatorMode = 'auto'): GenerativeModel {
  _ai = getAI(firebaseApp)

  let mode: InferenceMode
  if (simulatorMode === 'force-cloud') {
    mode = InferenceMode.ONLY_IN_CLOUD
  } else if (simulatorMode === 'force-ondevice') {
    mode = InferenceMode.ONLY_ON_DEVICE
  } else {
    mode = InferenceMode.PREFER_ON_DEVICE
  }

  _model = getGenerativeModel(_ai, {
    mode,
    inCloudParams: {
      model: 'gemini-2.5-flash', // cloud fallback model
    },
  })

  return _model
}

// ─── Inference source detector ────────────────────────────────────────────────
function detectSource (response: Awaited<ReturnType<GenerativeModel['generateContent']>>): InferenceSource {
  try {
    const meta = (response as any).response?.usageMetadata
    if (meta?.inferenceSource) {
      const src = String(meta.inferenceSource).toLowerCase()
      if (src.includes('device') || src.includes('nano')) return 'on-device'
      if (src.includes('cloud') || src.includes('vertex') || src.includes('gemini')) return 'cloud'
    }
    const version = (response as any).response?.modelVersion ?? ''
    if (version.toLowerCase().includes('nano')) return 'on-device'
    return 'cloud'
  } catch {
    return 'unknown'
  }
}

// ─── Public inference helper ──────────────────────────────────────────────────
export async function hybridGenerate (
  prompt:         string,
  simulatorMode?: SimulatorMode,
): Promise<HybridResult> {
  const model = getHybridModel(simulatorMode ?? 'auto')

  // Untuk on-device: panggil setelah interaksi user, sebelum generateContent
  if (simulatorMode !== 'force-cloud') {
    try {
      await (model as any).initializeDeviceModel()
    } catch (e) {
      console.warn('initializeDeviceModel failed:', e)
    }
  }

  const result    = await model.generateContent(prompt)
  const text      = result.response.text()
  const source    = detectSource(result)
  const modelName = (result as any).response?.modelVersion ?? 'gemini-2.5-flash'

  return { text, source, model: modelName }
}

// ─── Feature-specific AI helpers ─────────────────────────────────────────────

/** Feature A – Private On-Device Off-Campus Community Matcher */
export async function matchCommunities (
  interests: string,
  campusGaps: string,
  communities: string[],
  simulatorMode?: SimulatorMode,
): Promise<HybridResult> {
  const prompt = `You are a helpful community matcher for Quest Connect.
A student has the following interests: ${interests}
They feel their campus is missing: ${campusGaps}
Available off-campus communities nearby: ${communities.join(', ')}

Rank the top 3 communities that best fit this student and explain briefly (1-2 sentences each) why each is a great match.
Format: numbered list with community name bolded, then explanation.`

  return hybridGenerate(prompt, simulatorMode)
}

/** Feature B – Hybrid Quest Generator */
export async function generateQuest (
  goal: string,
  communityName: string,
  simulatorMode?: SimulatorMode,
): Promise<HybridResult> {
  const isComplex = goal.length > 80 || goal.toLowerCase().includes('campaign') || goal.toLowerCase().includes('multi')

  const prompt = isComplex
    ? `You are a Quest Designer for "${communityName}" on Quest Connect.
Goal: ${goal}

Create a multi-step Quest Campaign with:
1. Quest Name (catchy, 5-7 words)
2. Description (2-3 sentences)
3. Milestones: 3 steps with individual Star rewards (⭐)
4. Total Stars: sum of milestones
5. Difficulty: Beginner / Intermediate / Advanced
6. Time Estimate

Format as structured text with clear section headers.`
    : `You are a Quest Designer for "${communityName}" on Quest Connect.
Goal: ${goal}

Create a single Quest with:
1. Quest Name (catchy, 4-6 words)
2. Brief Description (1-2 sentences)
3. Star Reward: a number between 25 and 150 ⭐
4. Difficulty: Beginner / Intermediate / Advanced

Keep it concise and energizing.`

  return hybridGenerate(prompt, simulatorMode)
}

/** Feature C – Conversational Nearby Community Search */
export async function naturalLanguageSearch (
  query: string,
  communities: Array<{ name: string; category: string; tags: string[] }>,
  simulatorMode?: SimulatorMode,
): Promise<HybridResult> {
  const communityList = communities.map(c =>
    `- ${c.name} (${c.category}): ${c.tags.join(', ')}`
  ).join('\n')

  const prompt = `You are a community search assistant for Quest Connect.
User query: "${query}"

Available communities:
${communityList}

Return the best matching communities (up to 3) with:
1. Community name
2. Why it matches the query (1 sentence)
3. A suggested first Quest to try

Format as a friendly, brief response.`

  return hybridGenerate(prompt, simulatorMode)
}

/** Feature D – On-Device Quest Submission Verifier/Summarizer */
export async function summarizeSubmission (
  questTitle:  string,
  submissionText: string,
  simulatorMode?: SimulatorMode,
): Promise<HybridResult> {
  const prompt = `You are a Quest Reviewer for Quest Connect.
Quest: "${questTitle}"
Member Submission: "${submissionText}"

Provide:
1. Summary (1-2 sentences): What did the member accomplish?
2. Completeness: Complete / Partial / Insufficient
3. Star Award Recommendation: Full / Half / None
4. Quick Feedback (1 sentence for the member)

Be encouraging but accurate.`

  return hybridGenerate(prompt, simulatorMode)
}