<script setup lang="ts">
import { computed } from 'vue'
import type { HotspotQ } from '../../composables/types'
import { fmt } from '../../composables/useQuestions'

const props = defineProps<{ q: HotspotQ; modelValue: (number | null)[]; reveal?: boolean }>()
const emit = defineEmits<{ 'update:modelValue': [(number | null)[]] }>()

const parts = computed(() => props.q.stem.split('___'))

function set(i: number, v: string) {
  const next = [...(props.modelValue ?? props.q.blanks.map(() => null))]
  next[i] = v === '' ? null : Number(v)
  emit('update:modelValue', next)
}
function cls(i: number) {
  if (!props.reveal) return {}
  return props.modelValue?.[i] === props.q.answer[i] ? 'correct' : 'wrong'
}
</script>

<template>
  <p class="sb-hint">Select the answer that correctly completes the sentence.</p>
  <div class="sb-hotspot">
    <template v-for="(p, i) in parts" :key="i">
      <span v-html="fmt(p)" />
      <span v-if="i < q.blanks.length" class="sb-blank">
        <select :value="modelValue?.[i] ?? ''" :disabled="reveal" :class="cls(i)" @change="set(i, ($event.target as HTMLSelectElement).value)">
          <option value="" disabled>▼ choose…</option>
          <option v-for="(o, oi) in q.blanks[i]" :key="oi" :value="oi">{{ o }}</option>
        </select>
        <span v-if="reveal && modelValue?.[i] !== q.answer[i]" class="sb-blank-fix">✓ {{ q.blanks[i][q.answer[i]] }}</span>
      </span>
    </template>
  </div>
</template>
