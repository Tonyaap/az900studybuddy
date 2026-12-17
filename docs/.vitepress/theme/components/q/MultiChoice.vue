<script setup lang="ts">
import { computed } from 'vue'
import type { MultiQ } from '../../composables/types'
import { fmt } from '../../composables/useQuestions'

const props = defineProps<{ q: MultiQ; modelValue: number[]; reveal?: boolean; order: number[] }>()
const emit = defineEmits<{ 'update:modelValue': [number[]] }>()

const need = computed(() => props.q.answer.length)
const sel = computed(() => props.modelValue ?? [])

function toggle(i: number) {
  if (props.reveal) return
  const s = sel.value
  if (s.includes(i)) emit('update:modelValue', s.filter((x) => x !== i))
  else if (s.length < need.value) emit('update:modelValue', [...s, i])
  else emit('update:modelValue', [...s.slice(1), i]) // replace oldest pick, like swapping a checkbox
}
function cls(i: number) {
  const chosen = sel.value.includes(i)
  if (!props.reveal) return { selected: chosen }
  const right = props.q.answer.includes(i)
  return { selected: chosen, correct: right, wrong: chosen && !right, missed: right && !chosen }
}
</script>

<template>
  <p class="sb-hint">Select <strong>{{ need }}</strong> · {{ sel.length }}/{{ need }} selected</p>
  <div class="sb-options">
    <label v-for="(i, pos) in order" :key="i" class="sb-option" :class="cls(i)">
      <input type="checkbox" :checked="sel.includes(i)" :disabled="reveal" @change="toggle(i)" />
      <span class="sb-key">{{ String.fromCharCode(65 + pos) }}</span>
      <span class="sb-text" v-html="fmt(q.options[i])" />
      <span v-if="reveal && q.answer.includes(i)" class="sb-mark">✓</span>
      <span v-else-if="reveal && sel.includes(i)" class="sb-mark">✗</span>
    </label>
  </div>
</template>
