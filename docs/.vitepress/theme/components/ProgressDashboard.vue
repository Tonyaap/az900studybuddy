<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { withBase } from 'vitepress'
import { allQuestions } from '../composables/useQuestions'
import { loadProgress, progress, readiness, isDue, statFor, freshPoolLeft } from '../composables/useProgress'

const mounted = ref(false)
onMounted(() => { loadProgress(); mounted.value = true })

const r = computed(() => { void progress.questions; void progress.exams; return readiness() })
const due = computed(() => allQuestions.filter((q) => statFor(q.id) && isDue(q.id)).length)
const lastExam = computed(() => progress.exams.at(-1))
const poolLeft = computed(() => { void progress.questions; return freshPoolLeft() })
const streak = computed(() => {
  const days = new Set(progress.streakDays)
  let n = 0
  const d = new Date()
  if (!days.has(d.toISOString().slice(0, 10))) d.setDate(d.getDate() - 1) // today not done yet: count up to yesterday
  while (days.has(d.toISOString().slice(0, 10))) { n++; d.setDate(d.getDate() - 1) }
  return n
})
const rightLast = computed(() => allQuestions.filter((q) => statFor(q.id)?.lastCorrect).length)
/**
 * Only a mock exam says something about the real score, so that's the headline once there is one.
 * Until then: how many of the tried questions were right last time. Coverage and mastery stay out of it,
 * because mastery needs days of spacing and would show a low number however well the answers go.
 */
const hero = computed(() => {
  const { mock, mockIsFresh, seen } = r.value
  if (mock !== null) {
    return {
      label: 'Recent mock exams',
      value: mock,
      text: `${mock >= 0.85 ? '🏆 Exam-ready territory' : mock >= 0.7 ? '💪 Above the 70% pass mark' : '📚 Below the 70% pass mark'}${mockIsFresh ? ' · questions you had never seen before' : ''}`,
    }
  }
  if (!seen) return { label: 'Your progress', value: 0, text: '🚀 Not started yet. Begin with a drill.' }
  return { label: 'Right last time', value: rightLast.value / seen, text: `${rightLast.value} of the ${seen} questions you've tried. Not a prediction of your exam score.` }
})
const next = computed(() => ({ href: '/exam/drill', label: r.value.seen ? 'Continue drilling' : 'Start your first drill' }))
</script>

<template>
  <div v-if="mounted" class="sb-app sb-dash">
    <div class="sb-dash-hero">
      <div>
        <div class="sb-tile-label">{{ hero.label }}</div>
        <div class="sb-hero-num">{{ Math.round(hero.value * 100) }}<small>%</small></div>
        <div class="sb-muted">{{ hero.text }}</div>
      </div>
      <a class="sb-btn primary big" :href="withBase(next.href)">{{ next.label }} →</a>
    </div>
    <div class="sb-meter"><div class="brand" :style="{ width: `${hero.value * 100}%` }" /><i v-if="r.mock !== null" style="left: 85%" title="Target: 85%" /></div>
    <div class="sb-tiles">
      <div class="sb-tile">
        <div class="sb-tile-label">Coverage</div>
        <div class="sb-tile-value">{{ r.seen }}<small> / {{ r.total }}</small></div>
        <div class="sb-tile-sub">questions answered at least once</div>
      </div>
      <div class="sb-tile">
        <div class="sb-tile-label">Mastered</div>
        <div class="sb-tile-value">{{ r.mastered }}</div>
        <div class="sb-tile-sub">right 3+ times in a row, spaced over days</div>
      </div>
      <div class="sb-tile">
        <div class="sb-tile-label">Due for review</div>
        <div class="sb-tile-value">{{ due }}</div>
        <div class="sb-tile-sub">spaced-repetition queue</div>
      </div>
      <div class="sb-tile">
        <div class="sb-tile-label">Last mock</div>
        <div class="sb-tile-value">{{ lastExam ? lastExam.score : '–' }}<small v-if="lastExam"> /1000</small></div>
        <div class="sb-tile-sub">
          <template v-if="lastExam"><span class="sb-level" :class="lastExam.passed ? 'ok' : 'bad'">{{ lastExam.passed ? '✓ PASS' : '✗ FAIL' }}</span> · {{ progress.exams.length }} taken<template v-if="lastExam.freshTotal"> · fresh {{ Math.round(((lastExam.freshCorrect ?? 0) / lastExam.freshTotal) * 100) }}%</template></template>
          <template v-else>no mock taken yet</template>
        </div>
      </div>
      <div class="sb-tile">
        <div class="sb-tile-label">🔒 Exam-only pool</div>
        <div class="sb-tile-value">{{ poolLeft }}</div>
        <div class="sb-tile-sub">never-seen questions saved for mock exams</div>
      </div>
      <div class="sb-tile">
        <div class="sb-tile-label">Streak</div>
        <div class="sb-tile-value">{{ streak }}<small> day{{ streak === 1 ? '' : 's' }}</small></div>
        <div class="sb-tile-sub">🔥 study a little every day</div>
      </div>
    </div>
  </div>
</template>
