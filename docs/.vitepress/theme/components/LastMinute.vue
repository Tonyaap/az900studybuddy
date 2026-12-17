<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { withBase } from 'vitepress'
import type { Question } from '../composables/types'
import { allQuestions, DOMAINS, fmt, isDeep, topicLabel } from '../composables/useQuestions'
import { loadProgress, progress } from '../composables/useProgress'

const mounted = ref(false)
const mid = (d: (typeof DOMAINS)[number]) => d.weight[0] + d.weight[1]

/** Every question you've ever missed, as one line to remember. Heaviest domain first, open misses on top. */
const groups = computed(() =>
  [...DOMAINS].sort((a, b) => mid(b) - mid(a)).map((d) => ({
    ...d,
    rows: allQuestions
      .filter((q) => q.domain === d.id && !isDeep(q) && (progress.questions[q.id]?.wrong ?? 0) > 0)
      .map((q) => ({ q, open: !progress.questions[q.id].lastCorrect }))
      .sort((a, b) => Number(b.open) - Number(a.open) || a.q.topic.localeCompare(b.q.topic)),
  })).filter((g) => g.rows.length),
)
const total = computed(() => groups.value.reduce((n, g) => n + g.rows.length, 0))

function answer(q: Question): string[] {
  switch (q.type) {
    case 'single': return [q.options[q.answer]]
    case 'multi': return q.answer.map((i) => q.options[i])
    case 'yesno': return q.statements.map((s, i) => `${q.answer[i] ? '✅ Yes' : '❌ No'}: ${s}`)
    case 'match': return q.items.map((s, i) => `${s} → **${q.options[q.answer[i]]}**`)
    case 'hotspot': return [q.blanks.map((b, i) => b[q.answer[i]]).join(' · ')]
  }
}
const print = () => window.print()
onMounted(() => { loadProgress(); mounted.value = true })
</script>

<template>
  <div v-if="mounted" class="sb-app sb-last-minute">
    <p v-if="!total" class="sb-muted">Nothing here yet. Questions you miss in a <a :href="withBase('/exam/drill')">drill</a> or <a :href="withBase('/exam/mock')">mock exam</a> show up as one line each.</p>
    <template v-else>
      <div class="sb-row spread">
        <span class="sb-muted small">{{ total }} things you got wrong at least once. 🔴 = still wrong last time.</span>
        <button class="sb-btn tiny sb-no-print" @click="print">🖨️ Print</button>
      </div>
      <section v-for="g in groups" :key="g.id">
        <h2 class="sb-h">{{ g.short }} <span class="sb-muted small">{{ g.weight[0] }}–{{ g.weight[1] }}% of the exam</span></h2>
        <ul class="sb-lm-list">
          <li v-for="{ q, open } in g.rows" :key="q.id">
            <div><span v-if="open" title="Still wrong last time">🔴 </span><strong>{{ topicLabel(q.topic) }}:</strong> <span v-html="fmt(q.trap ?? q.explanation)" /></div>
            <details class="sb-no-print">
              <summary class="sb-muted small">Show the question</summary>
              <p class="small" v-html="fmt(q.stem)" />
              <ul class="small"><li v-for="(a, i) in answer(q)" :key="i" v-html="fmt(a)" /></ul>
              <a :href="withBase(q.noteLink)" class="small">Open notes</a>
            </details>
          </li>
        </ul>
      </section>
    </template>
  </div>
</template>
