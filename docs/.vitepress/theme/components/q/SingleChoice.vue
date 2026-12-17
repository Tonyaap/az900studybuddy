<script setup lang="ts">
import type { SingleQ } from '../../composables/types'
import { fmt } from '../../composables/useQuestions'

const props = defineProps<{ q: SingleQ; modelValue: number | null; reveal?: boolean; order: number[] }>()
const emit = defineEmits<{ 'update:modelValue': [number] }>()

function cls(i: number) {
  if (!props.reveal) return { selected: props.modelValue === i }
  return {
    selected: props.modelValue === i,
    correct: i === props.q.answer,
    wrong: props.modelValue === i && i !== props.q.answer,
  }
}
</script>

<template>
  <div class="sb-options" role="radiogroup">
    <label v-for="(i, pos) in order" :key="i" class="sb-option" :class="cls(i)">
      <input type="radio" :name="q.id" :checked="modelValue === i" :disabled="reveal" @change="emit('update:modelValue', i)" />
      <span class="sb-key">{{ String.fromCharCode(65 + pos) }}</span>
      <span class="sb-text" v-html="fmt(q.options[i])" />
      <span v-if="reveal && i === q.answer" class="sb-mark">✓</span>
      <span v-else-if="reveal && modelValue === i" class="sb-mark">✗</span>
    </label>
  </div>
</template>
