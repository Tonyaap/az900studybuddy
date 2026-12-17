<script setup lang="ts">
import type { YesNoQ } from '../../composables/types'
import { fmt } from '../../composables/useQuestions'

const props = defineProps<{ q: YesNoQ; modelValue: (boolean | null)[]; reveal?: boolean }>()
const emit = defineEmits<{ 'update:modelValue': [(boolean | null)[]] }>()

function set(i: number, v: boolean) {
  if (props.reveal) return
  const next = [...(props.modelValue ?? props.q.statements.map(() => null))]
  next[i] = v
  emit('update:modelValue', next)
}
function cellCls(i: number, v: boolean) {
  const chosen = props.modelValue?.[i] === v
  if (!props.reveal) return { selected: chosen }
  return { selected: chosen, correct: props.q.answer[i] === v, wrong: chosen && props.q.answer[i] !== v }
}
</script>

<template>
  <div class="sb-table-wrap">
    <table class="sb-yesno">
      <thead>
        <tr><th>Statement</th><th>Yes</th><th>No</th></tr>
      </thead>
      <tbody>
        <tr v-for="(s, i) in q.statements" :key="i" :class="reveal ? (modelValue?.[i] === q.answer[i] ? 'row-ok' : 'row-bad') : ''">
          <td v-html="fmt(s)" />
          <td v-for="v in [true, false]" :key="String(v)" class="sb-yn-cell" :class="cellCls(i, v)">
            <label>
              <input type="radio" :name="`${q.id}-${i}`" :checked="modelValue?.[i] === v" :disabled="reveal" @change="set(i, v)" />
              <span class="sb-yn-dot" :aria-label="v ? 'Yes' : 'No'" />
            </label>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
