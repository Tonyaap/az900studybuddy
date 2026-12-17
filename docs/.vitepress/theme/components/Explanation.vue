<script setup lang="ts">
import { computed } from 'vue'
import { withBase } from 'vitepress'
import type { Question, Response } from '../composables/types'
import { fmt, partialScore } from '../composables/useQuestions'

const props = defineProps<{ q: Question; response: Response; compact?: boolean }>()

const score = computed(() => partialScore(props.q, props.response))
const verdict = computed(() => (score.value === 1 ? 'correct' : score.value > 0 ? 'partial' : 'wrong'))

/** Label for a breakdown key depending on type. */
function label(k: string): string {
  const i = Number(k)
  const q = props.q
  switch (q.type) {
    case 'single':
    case 'multi': return q.options[i]
    case 'yesno': return q.statements[i]
    case 'match': return q.items[i]
    case 'hotspot': return q.blanks.length > 1 ? `Blank ${i + 1}` : 'Answer'
  }
}
function isRightPart(k: string): boolean | null {
  const i = Number(k)
  const q = props.q
  if (q.type === 'single') return i === q.answer
  if (q.type === 'multi') return q.answer.includes(i)
  return null
}
function badge(k: string): string {
  const i = Number(k)
  const q = props.q
  if (q.type === 'yesno') return q.answer[i] ? 'Yes' : 'No'
  if (q.type === 'match') return q.options[q.answer[i]]
  if (q.type === 'hotspot') return q.blanks[i][q.answer[i]]
  const r = isRightPart(k)
  return r ? 'Correct' : 'Wrong'
}
const entries = computed(() => Object.entries(props.q.breakdown ?? {}).sort((a, b) => Number(a[0]) - Number(b[0])))
</script>

<template>
  <section class="sb-expl" :class="verdict">
    <div class="sb-verdict">
      <template v-if="verdict === 'correct'">✅ Correct</template>
      <template v-else-if="verdict === 'partial'">🟡 Partly correct ({{ Math.round(score * 100) }}%) – counts as wrong</template>
      <template v-else>❌ Incorrect</template>
    </div>
    <p class="sb-expl-main" v-html="fmt(q.explanation)" />

    <ul v-if="entries.length && !compact" class="sb-breakdown">
      <li v-for="[k, why] in entries" :key="k" :class="{ right: isRightPart(k) === true }">
        <span class="sb-bd-tag" :class="{ ok: isRightPart(k) !== false }">{{ badge(k) }}</span>
        <span class="sb-bd-label" v-html="fmt(label(k))" />
        <span class="sb-bd-why" v-html="fmt(why)" />
      </li>
    </ul>

    <div v-if="q.trap" class="sb-trap"><strong>⚠️ Exam trap:</strong> <span v-html="fmt(q.trap)" /></div>
    <a class="sb-notelink" :href="withBase(q.noteLink)" target="_blank">📖 Review this in the notes →</a>
  </section>
</template>
