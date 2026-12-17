<script setup lang="ts">
import { computed } from 'vue'
import type { Question, Response } from '../composables/types'
import { fmt, shuffle, domainName, topicLabel, TYPE_LABELS } from '../composables/useQuestions'
import SingleChoice from './q/SingleChoice.vue'
import MultiChoice from './q/MultiChoice.vue'
import YesNoSeries from './q/YesNoSeries.vue'
import DragMatch from './q/DragMatch.vue'
import Hotspot from './q/Hotspot.vue'

const props = defineProps<{
  q: Question
  modelValue: Response
  reveal?: boolean
  number?: number
  total?: number
  /** Hide topic/domain chips (mock exam doesn't tell you the topic). */
  hideMeta?: boolean
  /** Keep option order stable across re-renders (e.g. mock exam navigation). */
  order?: number[]
}>()
const emit = defineEmits<{ 'update:modelValue': [Response] }>()

const order = computed(() => {
  if (props.order) return props.order
  if (props.q.type === 'single' || props.q.type === 'multi') return shuffle(props.q.options.map((_, i) => i))
  return []
})
defineExpose({ order })
</script>

<template>
  <article class="sb-card">
    <header class="sb-card-head">
      <span v-if="number" class="sb-qnum">Question {{ number }}<template v-if="total"> of {{ total }}</template></span>
      <span class="sb-badge">{{ TYPE_LABELS[q.type] }}</span>
      <template v-if="!hideMeta">
        <span class="sb-badge soft">{{ domainName(q.domain) }}</span>
        <span class="sb-badge soft">{{ topicLabel(q.topic) }}</span>
        <span class="sb-diff" :title="`Difficulty ${q.difficulty}/3`">{{ '●'.repeat(q.difficulty) }}{{ '○'.repeat(3 - q.difficulty) }}</span>
      </template>
    </header>

    <p v-if="q.type !== 'hotspot'" class="sb-stem" v-html="fmt(q.stem)" />

    <SingleChoice v-if="q.type === 'single'" :model-value="(modelValue as any)" @update:model-value="emit('update:modelValue', $event)" :q="q" :reveal="reveal" :order="order" />
    <MultiChoice v-else-if="q.type === 'multi'" :model-value="(modelValue as any)" @update:model-value="emit('update:modelValue', $event)" :q="q" :reveal="reveal" :order="order" />
    <YesNoSeries v-else-if="q.type === 'yesno'" :model-value="(modelValue as any)" @update:model-value="emit('update:modelValue', $event)" :q="q" :reveal="reveal" />
    <DragMatch v-else-if="q.type === 'match'" :model-value="(modelValue as any)" @update:model-value="emit('update:modelValue', $event)" :q="q" :reveal="reveal" />
    <Hotspot v-else-if="q.type === 'hotspot'" :model-value="(modelValue as any)" @update:model-value="emit('update:modelValue', $event)" :q="q" :reveal="reveal" />

    <slot />
  </article>
</template>
