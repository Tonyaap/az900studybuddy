<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, nextTick, watch } from 'vue'
import { withBase } from 'vitepress'
import type { Question, Response, Confidence } from '../composables/types'
import { allQuestions, byId, DOMAINS, topicsFor, TYPE_LABELS, emptyResponse, isAnswered, isCorrect, shuffle, spreadTopics, topicLabel } from '../composables/useQuestions'
import { loadProgress, record, priority, progress, isWeak, isLocked, statFor, freshPoolLeft, inSprint, sprintPick } from '../composables/useProgress'
import QuestionCard from './QuestionCard.vue'
import Explanation from './Explanation.vue'

type Mode = 'sprint' | 'smart' | 'random' | 'missed' | 'unseen'
const MODES: { id: Mode; label: string; hint: string }[] = [
  { id: 'smart', label: '🧠 Smart', hint: 'The daily default: confident errors and misses first, then new, then due for review (spaced repetition)' },
  { id: 'sprint', label: '🏁 Exam sprint', hint: 'For the last days: most questions where you lose the most exam points, without the extra-deep details' },
  { id: 'missed', label: '🎯 Weak only', hint: 'Questions you missed, guessed, or got wrong while sure' },
  { id: 'unseen', label: '🆕 New only', hint: 'Never answered. Also great as a pretest before watching a video' },
  { id: 'random', label: '🎲 Random', hint: 'Anything, shuffled' },
]
const CONF: { id: Confidence; label: string; key: string; hint: string }[] = [
  { id: 'sure', label: '✅ Sure', key: 'Enter', hint: 'I know this' },
  { id: 'unsure', label: '🤔 Unsure', key: 'U', hint: 'Think so, not certain' },
  { id: 'guess', label: '🎲 Guessed', key: 'G', hint: 'No real idea' },
]

interface Item { q: Question; retest: boolean }
interface Result { q: Question; ok: boolean; conf: Confidence; retest: boolean }

/** A running session is saved after every step, so the browser's Back button, a reload or a click on a notes link doesn't lose it. */
const SAVE_KEY = 'studybuddy.drill.inprogress'
const AUTO_RESUME_MS = 12 * 3_600_000
interface Saved {
  v: 1
  at: number
  settings: { domain: string; topic: string; qtype: string; mode: Mode; size: number }
  queue: { id: string; retest: boolean }[]
  idx: number
  results: { id: string; ok: boolean; conf: Confidence; retest: boolean }[]
  response: Response
  order: number[] | null
  revealed: boolean
  lastConf: Confidence
}

const domain = ref('')
const topic = ref('')
const qtype = ref('')
const mode = ref<Mode>('smart')
const size = ref(20)

const phase = ref<'setup' | 'run' | 'done'>('setup')
const queue = ref<Item[]>([])
const idx = ref(0)
const response = ref<Response>(null)
const revealed = ref(false)
const lastConf = ref<Confidence>('sure')
const results = ref<Result[]>([])
const order = ref<number[] | null>(null)
const card = ref<HTMLElement | null>(null)
const saved = ref<Saved | null>(null) // unfinished session offered on the setup screen
const resumed = ref(false)

const topics = computed(() => topicsFor(domain.value || undefined))
const current = computed(() => queue.value[idx.value])

const pool = computed(() => {
  void progress.questions
  let qs = allQuestions.filter((q) => !isLocked(q)) // exam-pool questions are reserved for mock exams
  if (domain.value) qs = qs.filter((q) => q.domain === domain.value)
  if (topic.value) qs = qs.filter((q) => q.topic === topic.value)
  if (qtype.value) qs = qs.filter((q) => q.type === qtype.value)
  if (mode.value === 'sprint') qs = qs.filter(inSprint)
  if (mode.value === 'missed') qs = qs.filter((q) => isWeak(q.id))
  if (mode.value === 'unseen') qs = qs.filter((q) => !statFor(q.id))
  return qs
})
const hiddenForExam = computed(() => { void progress.questions; return freshPoolLeft() })

function start(qs?: Question[]) {
  let list = qs ?? pool.value
  if (!qs && mode.value === 'sprint') list = sprintPick(list, size.value || list.length)
  else if (!qs) list = mode.value === 'smart' ? [...list].sort((a, b) => priority(a) - priority(b)) : shuffle(list)
  if (size.value > 0) list = list.slice(0, size.value)
  // interleave topics (unless the user deliberately picked a single topic)
  if (!topic.value && mode.value !== 'sprint') list = spreadTopics(list)
  queue.value = list.map((q) => ({ q, retest: false }))
  if (!queue.value.length) return
  idx.value = 0
  results.value = []
  saved.value = null
  resumed.value = false
  phase.value = 'run'
  load()
  dropQuery()
}
function load() {
  const q = current.value.q
  response.value = emptyResponse(q)
  order.value = q.type === 'single' || q.type === 'multi' ? shuffle(q.options.map((_, i) => i)) : null
  revealed.value = false
  nextTick(() => card.value?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }))
}
const answered = computed(() => current.value && isAnswered(current.value.q, response.value))
const lastOk = computed(() => current.value && revealed.value && isCorrect(current.value.q, response.value))

function check(conf: Confidence) {
  if (!answered.value || revealed.value) return
  const { q, retest } = current.value
  const ok = isCorrect(q, response.value)
  record(q, ok, conf, { retest })
  results.value.push({ q, ok, conf, retest })
  lastConf.value = conf
  revealed.value = true
  // Retest anything not solidly known: misses, and lucky guesses. Once per session.
  const shaky = !ok || conf === 'guess'
  if (shaky && !retest) queue.value.push({ q, retest: true })
}
function next() {
  resumed.value = false
  if (idx.value + 1 >= queue.value.length) { phase.value = 'done'; return }
  idx.value++
  load()
}

// ---- save / resume -------------------------------------------------------
const snapshot = computed<Omit<Saved, 'at'> | null>(() => {
  if (phase.value !== 'run' || !current.value) return null
  return {
    v: 1,
    settings: { domain: domain.value, topic: topic.value, qtype: qtype.value, mode: mode.value, size: size.value },
    queue: queue.value.map((i) => ({ id: i.q.id, retest: i.retest })),
    idx: idx.value,
    results: results.value.map((r) => ({ id: r.q.id, ok: r.ok, conf: r.conf, retest: r.retest })),
    response: response.value,
    order: order.value,
    revealed: revealed.value,
    lastConf: lastConf.value,
  }
})
watch(() => JSON.stringify(snapshot.value), () => {
  try {
    if (snapshot.value) localStorage.setItem(SAVE_KEY, JSON.stringify({ ...snapshot.value, at: Date.now() }))
    else if (phase.value !== 'setup') localStorage.removeItem(SAVE_KEY) // finished or ended
  } catch { /* storage full or blocked: nothing to do */ }
})

function readSaved(): Saved | null {
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null') as Saved | null
    if (!s || s.v !== 1 || !Array.isArray(s.queue)) return null
    // Skip questions that were removed from the bank since; keep the position on the same question.
    const keep = s.queue.map((it, i) => ({ ...it, i })).filter((it) => byId.has(it.id))
    const at = keep.findIndex((it) => it.i >= s.idx)
    if (at < 0) return null
    const same = keep[at].i === s.idx
    return {
      ...s,
      queue: keep.map(({ id, retest }) => ({ id, retest })),
      idx: at,
      results: s.results.filter((r) => byId.has(r.id)),
      response: same ? s.response : null,
      order: same ? s.order : null,
      revealed: same && s.revealed,
    }
  } catch { return null }
}
function resume(s: Saved) {
  domain.value = s.settings.domain
  topic.value = s.settings.topic
  qtype.value = s.settings.qtype
  mode.value = s.settings.mode
  size.value = s.settings.size
  queue.value = s.queue.map((it) => ({ q: byId.get(it.id)!, retest: it.retest }))
  results.value = s.results.map((r) => ({ q: byId.get(r.id)!, ok: r.ok, conf: r.conf, retest: r.retest }))
  idx.value = s.idx
  lastConf.value = s.lastConf
  phase.value = 'run'
  load()
  // Restore the half-filled answer and option order, unless the question changed shape since.
  const q = current.value.q
  const empty = emptyResponse(q)
  const r = s.response
  const fits = q.type === 'single' ? typeof r === 'number'
    : q.type === 'multi' ? Array.isArray(r)
    : Array.isArray(r) && r.length === (empty as unknown[]).length
  if (fits) response.value = r
  if (s.order && order.value && s.order.length === order.value.length) order.value = s.order
  revealed.value = s.revealed && isAnswered(q, response.value)
  saved.value = null
  resumed.value = true
  dropQuery()
}
/** A running session lives at plain /exam/drill, so Back → Forward (or reload) resumes it straight away
 *  instead of looking like a fresh "Drill this topic" link. */
function dropQuery() {
  if (location.search) history.replaceState(history.state, '', location.pathname + location.hash)
}
function discardSaved() {
  try { localStorage.removeItem(SAVE_KEY) } catch { /* ignore */ }
  saved.value = null
}
function retryMissed() {
  start(shuffle(firstTry.value.filter((r) => !r.ok || r.conf === 'guess').map((r) => r.q)))
}

const firstTry = computed(() => results.value.filter((r) => !r.retest))
const retests = computed(() => results.value.filter((r) => r.retest))
const score = computed(() => firstTry.value.filter((r) => r.ok).length)
const misconceptionsNow = computed(() => firstTry.value.filter((r) => !r.ok && r.conf === 'sure').length)
const luckyNow = computed(() => firstTry.value.filter((r) => r.ok && r.conf === 'guess').length)
const pendingRetests = computed(() => queue.value.slice(idx.value + 1).filter((i) => i.retest).length)

const verdictNote = computed(() => {
  if (!revealed.value || !current.value) return null
  const ok = lastOk.value
  const c = lastConf.value
  if (!ok && c === 'sure') return { cls: 'bad', text: '⚠️ Confident error, a misconception. These are the most valuable to fix: read every line of the breakdown. It comes back at the end of this session.' }
  if (ok && c === 'guess') return { cls: 'mid', text: '🎲 Lucky guess. It counts as unlearned: read the explanation, and it comes back at the end of this session.' }
  if (ok && c === 'unsure') return { cls: 'mid', text: '🤔 Right, but unsure. It will come back tomorrow instead of moving up a level.' }
  if (!ok && !current.value.retest) return { cls: 'bad', text: '🔁 Comes back at the end of this session for a retest.' }
  return null
})

// Keyboard: 1-9 / A-F pick option, Y/N fill yes-no rows, Enter = Sure (or Next), U = Unsure, G = Guessed
function onKey(e: KeyboardEvent) {
  if (phase.value !== 'run') return
  const t = e.target as HTMLElement
  if (t && (t.tagName === 'SELECT' || (t.tagName === 'INPUT' && (t as HTMLInputElement).type === 'text') || t.tagName === 'TEXTAREA')) return
  if (e.key === 'Enter') { e.preventDefault(); revealed.value ? next() : check('sure'); return }
  if (revealed.value) return
  const k = e.key.toLowerCase()
  if (k === 'u' && answered.value) { check('unsure'); return }
  if (k === 'g' && answered.value) { check('guess'); return }
  const q = current.value.q
  if (q.type === 'single' || q.type === 'multi') {
    const pos = /^[1-9]$/.test(k) ? Number(k) - 1 : /^[a-f]$/.test(k) ? k.charCodeAt(0) - 97 : -1
    if (pos < 0) return
    card.value?.querySelectorAll<HTMLInputElement>('.sb-option input')?.[pos]?.click()
  } else if (q.type === 'yesno' && /^[yn]$/.test(k)) {
    const r = [...(response.value as (boolean | null)[])]
    const i = r.findIndex((v) => v === null)
    if (i >= 0) { r[i] = k === 'y'; response.value = r }
  }
}

onMounted(() => {
  loadProgress()
  window.addEventListener('keydown', onKey)
  const p = new URLSearchParams(window.location.search)
  const s = readSaved()
  if (!s) discardSaved()
  // Came back to the page (Back/Forward, reload, the Drill menu link)? Carry on where you were.
  // Followed a "Drill this topic" link, or it's been a while? Then offer it instead.
  else if (!p.toString() && Date.now() - s.at < AUTO_RESUME_MS) { resume(s); return }
  else saved.value = s
  if (p.get('domain')) domain.value = p.get('domain')!
  if (p.get('topic')) {
    topic.value = p.get('topic')!
    const t = topicsFor().find((x) => x.id === topic.value)
    if (t) domain.value = t.domain
  }
  if (p.get('mode')) mode.value = p.get('mode') as Mode
})
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <div class="sb-app">
    <!-- SETUP -->
    <div v-if="phase === 'setup'" class="sb-panel">
      <div v-if="saved" class="sb-callout warn">
        <strong>You have an unfinished drill session</strong> (question {{ saved.idx + 1 }} of {{ saved.queue.length }}, {{ saved.results.filter((r) => !r.retest && r.ok).length }} right so far).
        <div class="sb-row"><button class="sb-btn primary" @click="resume(saved)">Resume it</button><button class="sb-btn" @click="discardSaved">Discard</button></div>
      </div>
      <div class="sb-grid-form">
        <label>Domain
          <select v-model="domain" @change="topic = ''">
            <option value="">All domains</option>
            <option v-for="d in DOMAINS" :key="d.id" :value="d.id">{{ d.short }} ({{ d.weight[0] }}–{{ d.weight[1] }}%)</option>
          </select>
        </label>
        <label>Topic
          <select v-model="topic">
            <option value="">All topics (mixed)</option>
            <option v-for="t in topics" :key="t.id" :value="t.id">{{ t.label }}</option>
          </select>
        </label>
        <label>Question type
          <select v-model="qtype">
            <option value="">All types</option>
            <option v-for="(l, k) in TYPE_LABELS" :key="k" :value="k">{{ l }}</option>
          </select>
        </label>
        <label>Session length
          <select v-model.number="size">
            <option :value="10">10 questions</option>
            <option :value="15">15 questions</option>
            <option :value="20">20 questions</option>
            <option :value="25">25 questions</option>
            <option :value="0">All matching</option>
          </select>
        </label>
      </div>
      <p v-if="topic" class="sb-muted small">💡 One topic at a time is good for <strong>first learning</strong>. Once you've seen a topic, switch back to <strong>All topics (mixed)</strong>: mixing similar topics trains you to tell them apart.</p>

      <div class="sb-modes">
        <button v-for="m in MODES" :key="m.id" type="button" class="sb-mode" :class="{ active: mode === m.id }" @click="mode = m.id">
          <strong>{{ m.label }}</strong><span>{{ m.hint }}</span>
        </button>
      </div>

      <div class="sb-row">
        <button class="sb-btn primary" :disabled="!pool.length" @click="start()">
          Start drilling · {{ size > 0 ? Math.min(size, pool.length) : pool.length }} question{{ pool.length === 1 ? '' : 's' }}
        </button>
        <span v-if="!pool.length" class="sb-muted">
          No questions match. <template v-if="mode === 'missed'">You have no weak questions here 🎉</template>
        </span>
      </div>
      <p class="sb-muted small">
        🔒 {{ hiddenForExam }} questions are held back for <a :href="withBase('/exam/mock')">mock exams</a>, so your mock score measures questions you've never seen, like the real exam.
      </p>
      <p class="sb-muted small">Keys: <kbd>1</kbd>–<kbd>9</kbd> / <kbd>A</kbd>–<kbd>F</kbd> pick options · <kbd>Y</kbd>/<kbd>N</kbd> fill yes/no rows · <kbd>Enter</kbd> = Sure / next · <kbd>U</kbd> = Unsure · <kbd>G</kbd> = Guessed</p>
    </div>

    <!-- RUN -->
    <div v-else-if="phase === 'run' && current" ref="card">
      <div class="sb-progressbar"><div :style="{ width: `${(idx / queue.length) * 100}%` }" /></div>
      <div class="sb-row spread small sb-muted">
        <span>{{ idx + 1 }} / {{ queue.length }} · ✅ {{ score }} · ❌ {{ firstTry.length - score }}<template v-if="pendingRetests"> · 🔁 {{ pendingRetests }} to retest</template></span>
        <button class="sb-link" @click="phase = 'done'">End session</button>
      </div>
      <div v-if="resumed" class="sb-resumed small">↩️ Picked up where you left off. Your session is saved after every answer, so Back, reload or a notes link won't lose it.</div>
      <div v-if="current.retest" class="sb-retest-banner">🔁 Retest: you missed (or guessed) this one earlier in the session.</div>

      <QuestionCard :key="`${idx}-${current.q.id}`" v-model="response" :q="current.q" :order="order ?? undefined" :reveal="revealed">
        <div v-if="verdictNote" class="sb-conf-note" :class="verdictNote.cls">{{ verdictNote.text }}</div>
        <Explanation v-if="revealed" :q="current.q" :response="response" />
        <div class="sb-actions">
          <template v-if="!revealed">
            <span class="sb-conf-label">How sure are you?</span>
            <button v-for="c in CONF" :key="c.id" class="sb-btn" :class="{ primary: c.id === 'sure' }" :disabled="!answered" :title="c.hint" @click="check(c.id)">
              {{ c.label }} <kbd>{{ c.key }}</kbd>
            </button>
          </template>
          <template v-else>
            <button class="sb-btn primary" @click="next">{{ idx + 1 >= queue.length ? 'Finish' : 'Next question' }} →</button>
            <span class="sb-muted small" style="align-self:center"><kbd>Enter</kbd></span>
          </template>
        </div>
      </QuestionCard>
    </div>

    <!-- DONE -->
    <div v-else-if="phase === 'done'" class="sb-panel">
      <h2 class="sb-h">Session done: {{ score }} / {{ firstTry.length }} <span v-if="firstTry.length">({{ Math.round((score / firstTry.length) * 100) }}%) on first try</span></h2>
      <div class="sb-tiles">
        <div class="sb-tile"><div class="sb-tile-label">⚠️ Confident errors</div><div class="sb-tile-value">{{ misconceptionsNow }}</div><div class="sb-tile-sub">misconceptions, top priority next time</div></div>
        <div class="sb-tile"><div class="sb-tile-label">🎲 Lucky guesses</div><div class="sb-tile-value">{{ luckyNow }}</div><div class="sb-tile-sub">right, but not counted as learned</div></div>
        <div class="sb-tile"><div class="sb-tile-label">🔁 Retests</div><div class="sb-tile-value">{{ retests.filter((r) => r.ok).length }}<small> / {{ retests.length }}</small></div><div class="sb-tile-sub">fixed within this session</div></div>
      </div>
      <ul class="sb-result-list">
        <li v-for="(r, i) in results" :key="i" :class="r.ok ? 'ok' : 'bad'">
          <span>{{ r.ok ? (r.conf === 'guess' ? '🎲' : '✅') : (r.conf === 'sure' ? '⚠️' : '❌') }}</span>
          <span v-if="r.retest" class="sb-level none">🔁 retest</span>
          <span class="sb-clip">{{ r.q.stem.replace(/\*\*/g, '') }}</span>
          <a :href="withBase(r.q.noteLink)" class="sb-muted small">{{ topicLabel(r.q.topic) }}</a>
        </li>
      </ul>
      <div class="sb-row">
        <button v-if="firstTry.some((r) => !r.ok || r.conf === 'guess')" class="sb-btn primary" @click="retryMissed">🔁 Drill the {{ firstTry.filter((r) => !r.ok || r.conf === 'guess').length }} shaky ones again</button>
        <button class="sb-btn" @click="start()">New session (same settings)</button>
        <button class="sb-btn" @click="phase = 'setup'">Change settings</button>
      </div>
      <p class="sb-muted small">{{ Object.keys(progress.questions).length }} of {{ allQuestions.length }} questions answered at least once.</p>
    </div>
  </div>
</template>
