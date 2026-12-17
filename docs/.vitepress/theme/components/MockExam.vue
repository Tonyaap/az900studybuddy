<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import { withBase } from 'vitepress'
import type { Question, Response } from '../composables/types'
import { allQuestions, isDeep, byId, DOMAINS, sampleExam, emptyResponse, isAnswered, isCorrect, partialScore, shuffle, topicLabel } from '../composables/useQuestions'
import { loadProgress, record, recordExam, progress, isLocked, isFresh, statFor, freshPoolLeft, type ExamRecord } from '../composables/useProgress'
import QuestionCard from './QuestionCard.vue'
import Explanation from './Explanation.vue'

const SAVE_KEY = 'studybuddy.mock.inprogress'
const PASS = 700

const LENGTHS = [
  { n: 50, min: 45, label: 'Full exam', hint: '50 questions · 45 min, the real deal' },
  { n: 25, min: 23, label: 'Half exam', hint: '25 questions · 23 min' },
  { n: 10, min: 9, label: 'Quick check', hint: '10 questions · 9 min' },
]

interface Session {
  ids: string[]
  orders: Record<string, number[]>
  responses: Record<string, Response>
  flags: string[]
  startedAt: number
  durationSec: number
  index: number
  /** ids that had never been answered when the exam started */
  fresh?: string[]
}

const phase = ref<'intro' | 'run' | 'review' | 'results'>('intro')
const session = ref<Session | null>(null)
const choice = ref(0)
const now = ref(Date.now())
const confirmSubmit = ref(false)
const resumeAvailable = ref(false)
const result = ref<ExamRecord | null>(null)
const resultFilter = ref<'all' | 'wrong' | 'flagged'>('wrong')
const openId = ref<string | null>(null)
let timer: ReturnType<typeof setInterval> | undefined

const questions = computed<Question[]>(() => (session.value?.ids ?? []).map((id) => byId.get(id)!).filter(Boolean))
const current = computed(() => questions.value[session.value?.index ?? 0])
const remaining = computed(() => {
  if (!session.value) return 0
  return Math.max(0, session.value.durationSec - Math.floor((now.value - session.value.startedAt) / 1000))
})
const clock = computed(() => {
  const s = remaining.value
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
})
const answeredCount = computed(() => questions.value.filter((q) => isAnswered(q, session.value!.responses[q.id])).length)

function save() {
  try {
    if (session.value && (phase.value === 'run' || phase.value === 'review')) localStorage.setItem(SAVE_KEY, JSON.stringify(session.value))
    else localStorage.removeItem(SAVE_KEY)
  } catch { /* ignore */ }
}
watch(session, save, { deep: true })

function begin() {
  const L = LENGTHS[choice.value]
  // Prefer questions you've never seen: exam-pool first, then other unseen, then the stalest seen ones.
  const DAY = 86_400_000
  const rank = (q: Question) => {
    if (isLocked(q)) return 0
    if (isFresh(q)) return 1
    const days = (Date.now() - (statFor(q.id)?.lastSeen ?? 0)) / DAY
    return 2 + 0.49 / (1 + days)
  }
  const pool = allQuestions.filter((q) => !isDeep(q)) // keep the score close to the real exam
  const qs = sampleExam(Math.min(L.n, pool.length), rank, pool)
  const orders: Record<string, number[]> = {}
  const responses: Record<string, Response> = {}
  for (const q of qs) {
    if (q.type === 'single' || q.type === 'multi') orders[q.id] = shuffle(q.options.map((_, i) => i))
    responses[q.id] = emptyResponse(q)
  }
  session.value = { ids: qs.map((q) => q.id), orders, responses, flags: [], startedAt: Date.now(), durationSec: L.min * 60, index: 0, fresh: qs.filter(isFresh).map((q) => q.id) }
  phase.value = 'run'
  tick()
}
function resume() {
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null') as Session | null
    if (!s) return
    s.ids = s.ids.filter((id) => byId.has(id))
    session.value = s
    phase.value = 'run'
    tick()
  } catch { discard() }
}
function discard() {
  try { localStorage.removeItem(SAVE_KEY) } catch { /* ignore */ }
  resumeAvailable.value = false
}
function tick() {
  clearInterval(timer)
  now.value = Date.now()
  timer = setInterval(() => {
    now.value = Date.now()
    if ((phase.value === 'run' || phase.value === 'review') && remaining.value <= 0) submit()
  }, 1000)
}

function go(i: number) {
  if (!session.value) return
  session.value.index = Math.max(0, Math.min(questions.value.length - 1, i))
  phase.value = 'run'
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
function toggleFlag(id: string) {
  const f = session.value!.flags
  session.value!.flags = f.includes(id) ? f.filter((x) => x !== id) : [...f, id]
}
const isFlagged = (id: string) => session.value?.flags.includes(id)

function submit() {
  const s = session.value
  if (!s) return
  clearInterval(timer)
  const byDomain: ExamRecord['byDomain'] = {}
  let correct = 0
  let partial = 0
  let freshTotal = 0
  let freshCorrect = 0
  const freshSet = new Set(s.fresh ?? [])
  for (const q of questions.value) {
    const r = s.responses[q.id]
    const ok = isCorrect(q, r)
    partial += partialScore(q, r)
    if (ok) correct++
    if (freshSet.has(q.id)) { freshTotal++; if (ok) freshCorrect++ }
    byDomain[q.domain] ??= { total: 0, correct: 0 }
    byDomain[q.domain].total++
    if (ok) byDomain[q.domain].correct++
    record(q, ok)
  }
  const total = questions.value.length
  const rec: ExamRecord = {
    date: Date.now(),
    total,
    correct,
    score: Math.round((correct / total) * 1000),
    partialScore: Math.round((partial / total) * 1000),
    passed: Math.round((correct / total) * 1000) >= PASS,
    durationSec: Math.min(s.durationSec, Math.round((Date.now() - s.startedAt) / 1000)),
    byDomain,
    freshTotal,
    freshCorrect,
  }
  recordExam(rec)
  result.value = rec
  phase.value = 'results'
  confirmSubmit.value = false
  resultFilter.value = rec.correct === total ? 'all' : 'wrong'
  save()
  window.scrollTo({ top: 0 })
}

const resultList = computed(() => {
  const s = session.value
  if (!s) return []
  return questions.value
    .map((q, i) => ({ q, i, ok: isCorrect(q, s.responses[q.id]), flagged: s.flags.includes(q.id) }))
    .filter((x) => resultFilter.value === 'all' || (resultFilter.value === 'wrong' ? !x.ok : x.flagged))
})

const freshPct = computed(() => {
  const r = result.value
  return r && r.freshTotal ? Math.round(((r.freshCorrect ?? 0) / r.freshTotal) * 100) : null
})
const poolLeft = computed(() => { void progress.questions; return freshPoolLeft() })
const unseenLeft = computed(() => { void progress.questions; return allQuestions.filter(isFresh).length })

const verdict = computed(() => {
  const r = result.value
  if (!r) return ''
  if (freshPct.value !== null && (r.freshTotal ?? 0) >= 10 && freshPct.value < 70 && r.score >= 700)
    return `⚠️ You passed overall, but scored only ${freshPct.value}% on questions you'd never seen. That's the "96% on practice tests, then fail" pattern. Focus on understanding over recognition.`
  if (r.score >= 900) return '🏆 Exam-ready. Keep this up on 2–3 more mocks and book it.'
  if (r.score >= 800) return '💪 Strong pass. Clean up the weak domains below to remove the risk.'
  if (r.score >= PASS) return '😬 A pass, but too close for comfort. Drill your weak spots before booking.'
  return '📚 Not yet. Drill the weak domains below, then try again.'
})
const pastExams = computed(() => progress.exams.slice(-8).reverse())

onMounted(() => {
  loadProgress()
  try { resumeAvailable.value = !!localStorage.getItem(SAVE_KEY) } catch { /* ignore */ }
})
onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <div class="sb-app">
    <!-- INTRO -->
    <div v-if="phase === 'intro'" class="sb-panel">
      <div v-if="resumeAvailable" class="sb-callout warn">
        <strong>You have an unfinished mock exam.</strong>
        <div class="sb-row"><button class="sb-btn primary" @click="resume">Resume it</button><button class="sb-btn" @click="discard">Discard</button></div>
      </div>

      <div class="sb-lengths">
        <button v-for="(L, i) in LENGTHS" :key="L.n" type="button" class="sb-mode" :class="{ active: choice === i }" @click="choice = i">
          <strong>{{ L.label }}</strong><span>{{ L.hint }}</span>
        </button>
      </div>

      <ul class="sb-rules">
        <li>Questions are drawn according to the official weights: <span v-for="d in DOMAINS" :key="d.id" class="sb-badge soft">{{ d.short }} {{ d.weight[0] }}–{{ d.weight[1] }}%</span></li>
        <li>No feedback until you submit, just like the real exam. You can <strong>flag</strong> questions and come back.</li>
        <li><strong>Strict scoring:</strong> a question only counts if <em>every</em> part is right. The real exam sometimes gives partial credit, so your real score will be equal or higher.</li>
        <li>Pass mark: <strong>700 / 1000</strong>. Aim for <strong>850+</strong> here before you book the real exam.</li>
        <li>Your exam is saved locally, so reloading the page won't lose it. The clock keeps running.</li>
        <li>🔒 <strong>Never-seen questions come first</strong>: {{ poolLeft }} held back from Drill just for mocks, plus {{ unseenLeft - poolLeft }} other questions you haven't answered yet. Your <strong>fresh-question score</strong> is the best predictor of the real exam.</li>
      </ul>
      <button class="sb-btn primary big" :disabled="!allQuestions.length" @click="begin">Start {{ LENGTHS[choice].label.toLowerCase() }} →</button>

      <template v-if="pastExams.length">
        <h3 class="sb-h">Previous attempts</h3>
        <table class="sb-mini-table">
          <thead><tr><th>Date</th><th>Score</th><th>Correct</th><th>Fresh questions</th><th>Time</th></tr></thead>
          <tbody>
            <tr v-for="e in pastExams" :key="e.date">
              <td>{{ new Date(e.date).toLocaleString() }}</td>
              <td :class="e.passed ? 'ok' : 'bad'"><strong>{{ e.score }}</strong> {{ e.passed ? 'PASS' : 'FAIL' }}</td>
              <td>{{ e.correct }}/{{ e.total }}</td>
              <td>{{ e.freshTotal ? `${Math.round(((e.freshCorrect ?? 0) / e.freshTotal) * 100)}% (${e.freshCorrect}/${e.freshTotal})` : '–' }}</td>
              <td>{{ Math.round(e.durationSec / 60) }} min</td>
            </tr>
          </tbody>
        </table>
      </template>
    </div>

    <!-- RUN -->
    <template v-else-if="phase === 'run' && session && current">
      <div class="sb-exambar">
        <span class="sb-timer" :class="{ low: remaining < 300 }">⏱ {{ clock }}</span>
        <span class="sb-muted small">{{ answeredCount }}/{{ questions.length }} answered</span>
        <button class="sb-btn" @click="phase = 'review'">Review all</button>
      </div>

      <QuestionCard
        :key="current.id" v-model="session.responses[current.id]" :q="current" :order="session.orders[current.id]"
        :number="session.index + 1" :total="questions.length" hide-meta
      />

      <div class="sb-actions spread">
        <button class="sb-btn" :disabled="session.index === 0" @click="go(session.index - 1)">← Previous</button>
        <button class="sb-btn" :class="{ flagged: isFlagged(current.id) }" @click="toggleFlag(current.id)">
          {{ isFlagged(current.id) ? '🚩 Flagged' : '🏳️ Flag for review' }}
        </button>
        <button v-if="session.index < questions.length - 1" class="sb-btn primary" @click="go(session.index + 1)">Next →</button>
        <button v-else class="sb-btn primary" @click="phase = 'review'">Review &amp; submit →</button>
      </div>
    </template>

    <!-- REVIEW -->
    <div v-else-if="phase === 'review' && session" class="sb-panel">
      <div class="sb-exambar">
        <span class="sb-timer" :class="{ low: remaining < 300 }">⏱ {{ clock }}</span>
        <span class="sb-muted small">{{ answeredCount }}/{{ questions.length }} answered · {{ session.flags.length }} flagged</span>
      </div>
      <h3 class="sb-h">Review your answers</h3>
      <div class="sb-navgrid">
        <button
          v-for="(q, i) in questions" :key="q.id" type="button"
          :class="{ answered: isAnswered(q, session.responses[q.id]), flagged: isFlagged(q.id) }"
          :title="isFlagged(q.id) ? 'Flagged' : isAnswered(q, session.responses[q.id]) ? 'Answered' : 'Unanswered'"
          @click="go(i)"
        >{{ i + 1 }}<span v-if="isFlagged(q.id)">🚩</span></button>
      </div>
      <p class="sb-muted small">⬜ unanswered · 🟦 answered · 🚩 flagged. Click a number to jump to that question.</p>

      <div v-if="!confirmSubmit" class="sb-row">
        <button class="sb-btn" @click="go(session.index)">← Back to questions</button>
        <button class="sb-btn primary" @click="confirmSubmit = true">Submit exam</button>
      </div>
      <div v-else class="sb-callout warn">
        <strong>Submit now?</strong>
        <span v-if="answeredCount < questions.length"> {{ questions.length - answeredCount }} question(s) are unanswered and will count as wrong.</span>
        <span v-if="session.flags.length"> You still have {{ session.flags.length }} flagged.</span>
        <div class="sb-row">
          <button class="sb-btn primary" @click="submit">Yes, submit</button>
          <button class="sb-btn" @click="confirmSubmit = false">Cancel</button>
        </div>
      </div>
    </div>

    <!-- RESULTS -->
    <div v-else-if="phase === 'results' && result && session" class="sb-panel">
      <div class="sb-scorehead" :class="result.passed ? 'ok' : 'bad'">
        <div class="sb-score">{{ result.score }}<small>/1000</small></div>
        <div>
          <div class="sb-passfail">{{ result.passed ? 'PASS' : 'FAIL' }}</div>
          <div class="sb-muted small">{{ result.correct }}/{{ result.total }} fully correct · with partial credit ≈ {{ result.partialScore }} · {{ Math.round(result.durationSec / 60) }} min</div>
        </div>
      </div>
      <div v-if="result.freshTotal" class="sb-fresh">
        <div><div class="sb-tile-label">🔒 Fresh-question score</div><div class="sb-tile-value">{{ freshPct }}%</div></div>
        <div class="sb-muted small">{{ result.freshCorrect }}/{{ result.freshTotal }} correct on questions you had <strong>never seen</strong> before this exam. This is the number that predicts the real exam best: aim for <strong>80%+</strong>. The other {{ result.total - result.freshTotal }} questions you'd seen before, so they partly measure recognition.</div>
      </div>
      <p class="sb-verdict-text">{{ verdict }}</p>

      <h3 class="sb-h">By domain</h3>
      <div v-for="d in DOMAINS" :key="d.id" class="sb-dbar">
        <template v-if="result.byDomain[d.id]">
          <div class="sb-dbar-label">
            <span>{{ d.short }}</span>
            <span><strong>{{ Math.round((result.byDomain[d.id].correct / result.byDomain[d.id].total) * 100) }}%</strong> · {{ result.byDomain[d.id].correct }}/{{ result.byDomain[d.id].total }}</span>
          </div>
          <div class="sb-meter"><div :class="(result.byDomain[d.id].correct / result.byDomain[d.id].total) >= 0.7 ? 'ok' : 'bad'" :style="{ width: `${(result.byDomain[d.id].correct / result.byDomain[d.id].total) * 100}%` }" /><i style="left: 70%" title="70% pass line" /></div>
        </template>
      </div>

      <h3 class="sb-h">Go through your answers</h3>
      <div class="sb-tabs">
        <button :class="{ active: resultFilter === 'wrong' }" @click="resultFilter = 'wrong'">❌ Wrong ({{ result.total - result.correct }})</button>
        <button :class="{ active: resultFilter === 'flagged' }" @click="resultFilter = 'flagged'">🚩 Flagged ({{ session.flags.length }})</button>
        <button :class="{ active: resultFilter === 'all' }" @click="resultFilter = 'all'">All ({{ result.total }})</button>
      </div>
      <div v-for="x in resultList" :key="x.q.id" class="sb-review-item" :class="x.ok ? 'ok' : 'bad'">
        <button class="sb-review-head" @click="openId = openId === x.q.id ? null : x.q.id">
          <span>{{ x.ok ? '✅' : '❌' }} Q{{ x.i + 1 }}</span>
          <span class="sb-clip">{{ x.q.stem.replace(/\*\*/g, '') }}</span>
          <span class="sb-muted small">{{ topicLabel(x.q.topic) }}</span>
        </button>
        <div v-if="openId === x.q.id">
          <QuestionCard :q="x.q" :model-value="session.responses[x.q.id]" :order="session.orders[x.q.id]" reveal>
            <Explanation :q="x.q" :response="session.responses[x.q.id]" />
          </QuestionCard>
        </div>
      </div>
      <p v-if="!resultList.length" class="sb-muted">Nothing here 🎉</p>

      <div class="sb-row">
        <a class="sb-btn primary" :href="withBase('/exam/drill?mode=missed')">🎯 Drill my weak spots</a>
        <button class="sb-btn" @click="phase = 'intro'; session = null">New mock exam</button>
      </div>
    </div>
  </div>
</template>
