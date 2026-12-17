<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { withBase } from 'vitepress'
import { allQuestions, DOMAINS, domainName, topicLabel } from '../composables/useQuestions'
import { loadProgress, progress, topicStats, exportProgress, importProgress, resetProgress, isWeak } from '../composables/useProgress'

const copied = ref(false)
const showImport = ref(false)
const importText = ref('')
const importError = ref('')
const confirmReset = ref(false)
const mounted = ref(false)

const stats = computed(() => {
  void progress.questions // reactive dependency
  return topicStats().sort((a, b) => {
    // worst first: lowest accuracy among seen topics; unseen last
    const aa = a.accuracy ?? 2, bb = b.accuracy ?? 2
    return aa - bb || b.weak - a.weak || a.topic.localeCompare(b.topic)
  })
})
const weakQuestions = computed(() =>
  allQuestions
    .filter((q) => isWeak(q.id))
    .map((q) => ({ q, s: progress.questions[q.id] }))
    .sort((a, b) => Number(!!b.s.misconception) - Number(!!a.s.misconception) || b.s.wrong - a.s.wrong || b.s.lastSeen - a.s.lastSeen)
    .slice(0, 25),
)
const domainStats = computed(() =>
  DOMAINS.map((d) => {
    const ts = stats.value.filter((t) => t.domain === d.id)
    const c = ts.reduce((a, t) => a + t.correct, 0)
    const w = ts.reduce((a, t) => a + t.wrong, 0)
    const total = ts.reduce((a, t) => a + t.total, 0)
    const seen = ts.reduce((a, t) => a + t.seen, 0)
    const mastered = ts.reduce((a, t) => a + t.mastered, 0)
    return { ...d, acc: c + w ? c / (c + w) : null, total, seen, mastered }
  }),
)

function level(acc: number | null) {
  if (acc === null) return { cls: 'none', icon: '○', label: 'Not started' }
  if (acc >= 0.85) return { cls: 'ok', icon: '✓', label: 'Strong' }
  if (acc >= 0.7) return { cls: 'mid', icon: '◐', label: 'Borderline' }
  return { cls: 'bad', icon: '✗', label: 'Weak' }
}
const pct = (x: number | null) => (x === null ? '–' : `${Math.round(x * 100)}%`)

async function copyExport() {
  const json = exportProgress()
  try {
    await navigator.clipboard.writeText(json)
    copied.value = true
    setTimeout(() => (copied.value = false), 2500)
  } catch {
    importText.value = json
    showImport.value = true
  }
}
function doImport() {
  importError.value = ''
  try { importProgress(importText.value); showImport.value = false; importText.value = '' }
  catch (e: any) { importError.value = e.message ?? String(e) }
}

onMounted(() => { loadProgress(); mounted.value = true })
</script>

<template>
  <div class="sb-app" v-if="mounted">
    <div class="sb-tiles">
      <div v-for="d in domainStats" :key="d.id" class="sb-tile">
        <div class="sb-tile-label">{{ d.short }} <span class="sb-muted">· {{ d.weight[0] }}–{{ d.weight[1] }}%</span></div>
        <div class="sb-tile-value">{{ pct(d.acc) }}</div>
        <div class="sb-tile-sub"><span class="sb-level" :class="level(d.acc).cls">{{ level(d.acc).icon }} {{ level(d.acc).label }}</span> · {{ d.seen }}/{{ d.total }} seen · {{ d.mastered }} mastered</div>
      </div>
    </div>

    <h2 class="sb-h">Topics, weakest first</h2>
    <div class="sb-table-wrap">
      <table class="sb-mini-table sb-topics">
        <thead>
          <tr><th>Topic</th><th>Domain</th><th>Accuracy</th><th>Seen</th><th>Mastered</th><th>Weak</th><th></th></tr>
        </thead>
        <tbody>
          <tr v-for="t in stats" :key="t.topic">
            <td><strong>{{ topicLabel(t.topic) }}</strong></td>
            <td class="sb-muted small">{{ domainName(t.domain) }}</td>
            <td>
              <div class="sb-acc">
                <span class="sb-level" :class="level(t.accuracy).cls">{{ level(t.accuracy).icon }}</span>
                <span class="sb-acc-num">{{ pct(t.accuracy) }}</span>
                <div class="sb-meter thin"><div :class="level(t.accuracy).cls" :style="{ width: `${(t.accuracy ?? 0) * 100}%` }" /></div>
              </div>
            </td>
            <td>{{ t.seen }}/{{ t.total }}</td>
            <td>{{ t.mastered }}</td>
            <td><span v-if="t.weak" class="sb-level bad">{{ t.weak }}</span><span v-else class="sb-muted">0</span></td>
            <td><a class="sb-btn tiny" :href="withBase(`/exam/drill?topic=${t.topic}${t.weak ? '&mode=missed' : ''}`)">Drill</a></td>
          </tr>
        </tbody>
      </table>
    </div>
    <p class="sb-muted small">Accuracy counts every attempt. "Mastered" means answered correctly <em>and sure</em> 3+ times in a row, spaced out over days. "Weak" means you got it wrong last time, guessed it, got it wrong while sure, or have missed it more often than you've got it right.</p>

    <h2 class="sb-h">Questions you keep missing</h2>
    <p v-if="!weakQuestions.length" class="sb-muted">None yet. Go do a <a :href="withBase('/exam/drill')">drill</a> or a <a :href="withBase('/exam/mock')">mock exam</a>.</p>
    <ul v-else class="sb-result-list">
      <li v-for="{ q, s } in weakQuestions" :key="q.id" class="bad">
        <span class="sb-level bad">✗{{ s.wrong }}</span>
        <span v-if="s.misconception" class="sb-level mid" title="You got this wrong while sure: a misconception">⚠️ confident error</span>
        <span v-else-if="s.lastConfidence === 'guess' && s.lastCorrect === false && s.wrong === 0" class="sb-level mid" title="Answered correctly, but by guessing">🎲 guessed</span>
        <span class="sb-clip">{{ q.stem.replace(/\*\*/g, '') }}</span>
        <a :href="withBase(q.noteLink)" class="small">notes</a>
      </li>
    </ul>
    <div v-if="weakQuestions.length" class="sb-row"><a class="sb-btn primary" :href="withBase('/exam/drill?mode=missed')">🎯 Drill all weak questions</a><a class="sb-btn" :href="withBase('/exam/last-minute')">📄 Last-minute sheet</a></div>

    <h2 class="sb-h">Your data</h2>
    <p class="sb-muted small">Progress lives in this browser only; nothing is sent anywhere. Copy it to back it up, or to import it in another browser.</p>
    <div class="sb-row">
      <button class="sb-btn primary" @click="copyExport">{{ copied ? '✓ Copied to clipboard' : '📋 Copy progress JSON' }}</button>
      <button class="sb-btn" @click="showImport = !showImport">Import…</button>
      <button v-if="!confirmReset" class="sb-btn danger" @click="confirmReset = true">Reset progress</button>
      <template v-else>
        <span class="sb-muted small">Erase all progress and exam history?</span>
        <button class="sb-btn danger" @click="resetProgress(); confirmReset = false">Yes, erase</button>
        <button class="sb-btn" @click="confirmReset = false">Cancel</button>
      </template>
    </div>
    <div v-if="showImport" class="sb-import">
      <textarea v-model="importText" rows="8" placeholder="Paste progress JSON here" />
      <div class="sb-row">
        <button class="sb-btn primary" :disabled="!importText.trim()" @click="doImport">Import (merges with current progress)</button>
        <span v-if="importError" class="sb-level bad">{{ importError }}</span>
      </div>
    </div>
  </div>
</template>
