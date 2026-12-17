<script setup lang="ts">
import { ref } from 'vue'
import type { MatchQ } from '../../composables/types'
import { fmt } from '../../composables/useQuestions'

const props = defineProps<{ q: MatchQ; modelValue: (number | null)[]; reveal?: boolean }>()
const emit = defineEmits<{ 'update:modelValue': [(number | null)[]] }>()

/** Click-to-place fallback: pick a chip, then click a slot. */
const picked = ref<number | null>(null)
const over = ref<number | null>(null)

function place(item: number, opt: number | null) {
  if (props.reveal) return
  const next = [...(props.modelValue ?? props.q.items.map(() => null))]
  next[item] = opt
  emit('update:modelValue', next)
}
function onDragStart(e: DragEvent, opt: number) {
  e.dataTransfer?.setData('text/plain', String(opt))
  picked.value = opt
}
function onDrop(e: DragEvent, item: number) {
  over.value = null
  const v = e.dataTransfer?.getData('text/plain')
  if (v !== undefined && v !== '') place(item, Number(v))
  picked.value = null
}
function onSlotClick(item: number) {
  if (props.reveal) return
  if (picked.value !== null) { place(item, picked.value); picked.value = null }
  else if (props.modelValue?.[item] !== null) place(item, null) // click filled slot → clear
}
function slotCls(i: number) {
  const v = props.modelValue?.[i]
  if (!props.reveal) return { filled: v !== null && v !== undefined, over: over.value === i, armed: picked.value !== null }
  return { filled: true, correct: v === props.q.answer[i], wrong: v !== props.q.answer[i] }
}
</script>

<template>
  <div class="sb-match">
    <div class="sb-pool" aria-label="Answer choices">
      <div class="sb-pool-title">Choices <span class="sb-hint-inline">drag onto a box, or click a choice then click a box</span></div>
      <button
        v-for="(o, oi) in q.options" :key="oi" type="button"
        class="sb-chip" :class="{ armed: picked === oi }" :draggable="!reveal" :disabled="reveal"
        @dragstart="onDragStart($event, oi)" @dragend="picked = null"
        @click="picked = picked === oi ? null : oi"
        v-html="fmt(o)"
      />
    </div>
    <div class="sb-match-rows">
      <div v-for="(it, i) in q.items" :key="i" class="sb-match-row">
        <div class="sb-match-item" v-html="fmt(it)" />
        <div
          class="sb-slot" :class="slotCls(i)" role="button" tabindex="0"
          @click="onSlotClick(i)" @keydown.enter="onSlotClick(i)"
          @dragover.prevent="over = i" @dragleave="over = null" @drop.prevent="onDrop($event, i)"
        >
          <span v-if="modelValue?.[i] !== null && modelValue?.[i] !== undefined" v-html="fmt(q.options[modelValue[i] as number])" />
          <span v-else class="sb-slot-empty">drop here</span>
          <span v-if="reveal && modelValue?.[i] !== q.answer[i]" class="sb-slot-fix">→ {{ q.options[q.answer[i]] }}</span>
        </div>
      </div>
    </div>
  </div>
</template>
