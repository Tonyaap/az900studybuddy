import { effectScope, reactive, watch } from 'vue'
import type { Question, Confidence } from './types'
import { allQuestions, DOMAINS, isDeep, shuffle, spreadTopics } from './useQuestions'

/** Leitner boxes 1..5 → days until the question is due again. */
export const BOX_INTERVAL_DAYS = [0, 0, 1, 3, 7, 21]
const DAY = 86_400_000
const KEY = 'studybuddy.progress.v1'

export interface QStat {
  box: number          // 1..5 (0 = never seen)
  seen: number
  correct: number
  wrong: number
  streak: number       // consecutive correct
  lastSeen: number     // epoch ms
  lastCorrect: boolean
  due: number          // epoch ms
  lastConfidence?: Confidence
  misconceptions?: number // wrong while "sure" (high-confidence errors)
  luckyGuesses?: number   // right while "guessed"
  misconception?: boolean // last miss was a confident one
}
export interface ExamRecord {
  date: number
  total: number
  correct: number
  score: number        // 0..1000, strict
  partialScore: number // 0..1000, with partial credit
  passed: boolean
  durationSec: number
  byDomain: Record<string, { total: number; correct: number }>
  /** Questions never seen before this exam: the best predictor of the real exam. */
  freshTotal?: number
  freshCorrect?: number
}
export interface ProgressState {
  version: 1
  questions: Record<string, QStat>
  exams: ExamRecord[]
  streakDays: string[] // yyyy-mm-dd of days with activity
}

const empty = (): ProgressState => ({ version: 1, questions: {}, exams: [], streakDays: [] })

export const progress = reactive<ProgressState>(empty())
let loaded = false

function safeGet(): ProgressState | null {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? { ...empty(), ...JSON.parse(raw) } : null
  } catch { return null }
}
function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(progress)) } catch { /* storage unavailable */ }
}

/** Call from onMounted (localStorage doesn't exist during SSR). Safe to call repeatedly. */
export function loadProgress() {
  if (loaded || typeof window === 'undefined') return progress
  loaded = true
  const saved = safeGet()
  if (saved) Object.assign(progress, saved)
  // Detached scope: this runs inside a component's onMounted, and a normal watcher would be stopped when that
  // component unmounts (e.g. clicking through to a notes page). After that, no answer would be saved any more.
  effectScope(true).run(() => watch(progress, persist, { deep: true }))
  // keep tabs in sync
  window.addEventListener('storage', (e) => {
    if (e.key === KEY) { const s = safeGet(); if (s) Object.assign(progress, s) }
  })
  return progress
}

const today = () => new Date().toISOString().slice(0, 10)

/**
 * Record an answer.
 * - sure + right   → promote one Leitner box (normal spaced repetition)
 * - unsure + right → counts as right, but no promotion; review again tomorrow
 * - guess + right  → lucky guess: counts as right in stats, but scheduled like a miss (box 1)
 * - sure + wrong   → misconception: box 1, flagged, comes back first
 * - retest (same-session re-ask after a miss) → updates stats, never promotes (it isn't spaced)
 */
export function record(q: Question, correct: boolean, confidence: Confidence = 'sure', opts: { retest?: boolean } = {}) {
  const now = Date.now()
  const s: QStat = progress.questions[q.id] ?? { box: 0, seen: 0, correct: 0, wrong: 0, streak: 0, lastSeen: 0, lastCorrect: false, due: 0 }
  s.seen++
  s.lastSeen = now
  s.lastConfidence = confidence
  if (opts.retest) {
    if (correct) { s.correct++; s.lastCorrect = true; s.box = Math.max(1, Math.min(s.box, 1)); s.due = now + DAY }
    else { s.wrong++; s.lastCorrect = false; s.box = 1; s.due = now }
  } else if (correct && confidence === 'sure') {
    s.correct++; s.streak++; s.lastCorrect = true; s.misconception = false
    s.box = Math.min(5, Math.max(1, s.box) + 1)
    s.due = now + BOX_INTERVAL_DAYS[s.box] * DAY
  } else if (correct && confidence === 'unsure') {
    s.correct++; s.streak = 0; s.lastCorrect = true
    s.box = Math.max(1, s.box)
    s.due = now + DAY
  } else if (correct) { // lucky guess
    s.correct++; s.streak = 0; s.lastCorrect = false
    s.luckyGuesses = (s.luckyGuesses ?? 0) + 1
    s.box = 1
    s.due = now
  } else {
    s.wrong++; s.streak = 0; s.lastCorrect = false; s.box = 1; s.due = now
    if (confidence === 'sure') { s.misconceptions = (s.misconceptions ?? 0) + 1; s.misconception = true }
  }
  progress.questions[q.id] = s
  const d = today()
  if (!progress.streakDays.includes(d)) progress.streakDays.push(d)
}

export function recordExam(r: ExamRecord) {
  progress.exams.push(r)
}

export const statFor = (id: string): QStat | undefined => progress.questions[id]

/** "Mastered" = box ≥ 4 (answered correctly at least 3× in a row, spaced). */
export const isMastered = (id: string) => (progress.questions[id]?.box ?? 0) >= 4
export const isWeak = (id: string) => {
  const s = progress.questions[id]
  return !!s && (s.box <= 1 || s.wrong > s.correct || !!s.misconception)
}
/** Exam-pool questions stay hidden from Drill until they've appeared once (in a mock exam). */
export const isLocked = (q: Question) => q.pool === 'exam' && !progress.questions[q.id]
export const isFresh = (q: Question) => !progress.questions[q.id]
export const freshPoolLeft = () => allQuestions.filter(isLocked).length
export const isDue = (id: string) => {
  const s = progress.questions[id]
  return !s || s.due <= Date.now()
}

/** Priority for smart drilling: lower = sooner. Missed-and-due first, then unseen, then due by box. */
export function priority(q: Question): number {
  const s = progress.questions[q.id]
  if (!s) return 2 + Math.random()
  const overdueDays = (Date.now() - s.due) / DAY
  if (s.due > Date.now()) return 100 + s.box * 10 + Math.random() // not due — last
  if (s.misconception) return -1 + Math.random() // confident errors first
  if (!s.lastCorrect) return 0 + Math.random()
  return 3 + s.box * 2 - Math.min(overdueDays, 5) * 0.2 + Math.random()
}

/** Right and sure last time, nothing open: no need to spend the last days on it. */
const isSolid = (q: Question) => { const s = progress.questions[q.id]; return !!s && s.lastCorrect && !isWeak(q.id) }
export const inSprint = (q: Question) => !isDeep(q) && !isSolid(q)

/**
 * Exam sprint, for the last days before the exam. Splits the session over the domains by
 * exam weight × how often you get that domain wrong, then does the same for topics within a domain.
 * Within a topic: missed last time first, then weak or never seen.
 */
export function sprintPick(pool: Question[], n: number): Question[] {
  const errorRate = (match: (q: Question) => boolean) => {
    let c = 0, w = 0
    for (const q of allQuestions) { const s = progress.questions[q.id]; if (s && match(q)) { c += s.correct; w += s.wrong } }
    return (w + 1) / (c + w + 2) // smoothed, so a topic you've never seen counts as 50/50
  }
  const tier = (q: Question) => { const s = progress.questions[q.id]; return !s ? 1 : !s.lastCorrect ? 0 : s.wrong ? 1 : 2 }
  const groups = DOMAINS.map((d) => {
    const topics = new Map<string, Question[]>()
    for (const q of shuffle(pool.filter((x) => x.domain === d.id))) topics.set(q.topic, [...(topics.get(q.topic) ?? []), q])
    return {
      need: ((d.weight[0] + d.weight[1]) / 2) * errorRate((q) => q.domain === d.id),
      taken: 0,
      topics: [...topics].map(([t, qs]) => ({ need: errorRate((q) => q.topic === t), taken: 0, qs: qs.sort((a, b) => tier(a) - tier(b)) })),
    }
  })
  // Highest need per question already taken goes next, which keeps the split proportional to need.
  const best = <T extends { need: number; taken: number }>(xs: T[]) => xs.reduce((a, b) => (b.need / (b.taken + 1) > a.need / (a.taken + 1) ? b : a))
  const out: Question[] = []
  while (out.length < n) {
    const open = groups.filter((g) => g.topics.some((t) => t.qs.length))
    if (!open.length) break
    const g = best(open)
    const t = best(g.topics.filter((x) => x.qs.length))
    out.push(t.qs.shift()!)
    g.taken++
    t.taken++
  }
  return spreadTopics(shuffle(out))
}

export interface TopicStat { topic: string; domain: string; total: number; seen: number; correct: number; wrong: number; mastered: number; weak: number; due: number; accuracy: number | null }

export function topicStats(): TopicStat[] {
  const map = new Map<string, TopicStat>()
  for (const q of allQuestions) {
    const t = map.get(q.topic) ?? { topic: q.topic, domain: q.domain, total: 0, seen: 0, correct: 0, wrong: 0, mastered: 0, weak: 0, due: 0, accuracy: null }
    const s = progress.questions[q.id]
    t.total++
    if (s) { t.seen++; t.correct += s.correct; t.wrong += s.wrong }
    if (isMastered(q.id)) t.mastered++
    if (isWeak(q.id)) t.weak++
    if (s && isDue(q.id)) t.due++
    map.set(q.topic, t)
  }
  for (const t of map.values()) t.accuracy = t.correct + t.wrong ? t.correct / (t.correct + t.wrong) : null
  return [...map.values()]
}

/** Overall readiness 0..1: weighted blend of coverage, mastery and recent mock scores. */
export function readiness() {
  const total = allQuestions.length || 1
  const seen = allQuestions.filter((q) => progress.questions[q.id]).length
  const mastered = allQuestions.filter((q) => isMastered(q.id)).length
  const recent = progress.exams.slice(-3)
  // Prefer accuracy on questions that were fresh at exam time: that's what predicts the real exam.
  const freshT = recent.reduce((a, e) => a + (e.freshTotal ?? 0), 0)
  const freshC = recent.reduce((a, e) => a + (e.freshCorrect ?? 0), 0)
  const mock = !recent.length ? 0 : freshT >= 10 ? freshC / freshT : recent.reduce((a, e) => a + e.score, 0) / recent.length / 1000
  const coverage = seen / total
  const mastery = mastered / total
  const value = recent.length ? 0.2 * coverage + 0.4 * mastery + 0.4 * mock : 0.35 * coverage + 0.65 * mastery
  return { value, coverage, mastery, mock: recent.length ? mock : null, mockIsFresh: freshT >= 10, seen, mastered, total }
}

export function exportProgress(): string {
  const qs = Object.fromEntries(
    Object.entries(progress.questions).map(([id, s]) => {
      const q = allQuestions.find((x) => x.id === id)
      return [id, { ...s, topic: q?.topic, domain: q?.domain }]
    }),
  )
  return JSON.stringify({ exportedAt: new Date().toISOString(), totalQuestions: allQuestions.length, topics: topicStats(), ...progress, questions: qs }, null, 2)
}

/** Merges an export into the current progress: per question the most complete record wins, so importing never loses answers. */
export function importProgress(json: string) {
  const data = JSON.parse(json)
  if (!data || typeof data.questions !== 'object') throw new Error('Not a StudyBuddy progress file')
  const clean: ProgressState = { version: 1, questions: {}, exams: Array.isArray(data.exams) ? data.exams : [], streakDays: Array.isArray(data.streakDays) ? data.streakDays : [] }
  for (const [id, s] of Object.entries<any>(data.questions)) {
    const { topic, domain, ...rest } = s
    const cur = progress.questions[id]
    clean.questions[id] = cur && (cur.seen > rest.seen || (cur.seen === rest.seen && cur.lastSeen >= rest.lastSeen)) ? cur : rest
  }
  clean.questions = { ...progress.questions, ...clean.questions }
  const dates = new Set(progress.exams.map((e) => e.date))
  clean.exams = [...progress.exams, ...clean.exams.filter((e) => !dates.has(e.date))].sort((a, b) => a.date - b.date)
  clean.streakDays = [...new Set([...progress.streakDays, ...clean.streakDays])].sort()
  Object.assign(progress, clean)
}

export function resetProgress() {
  Object.assign(progress, empty())
}
