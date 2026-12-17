<script setup lang="ts">
import { ref, computed } from 'vue'
import { withBase } from 'vitepress'
import type { Demo, DemoField } from '../demos/types'
import { fmt } from '../composables/useQuestions'

const props = defineProps<{ demo: string }>()
const demos = import.meta.glob(['../demos/*.ts', '!../demos/types.ts'], { eager: true, import: 'default' }) as Record<string, Demo>
const d = computed(() => Object.values(demos).find((x) => x && (x as Demo).id === props.demo) as Demo | undefined)

const tab = ref(0)
const open = ref<string | null>(null)
const showAll = ref(false)
const values = ref<Record<string, string>>({})
const checks = ref<Record<string, boolean>>({})
const menu = ref<string | null>(null)

// deploy + delete experiment
const phase = ref<'form' | 'deploying' | 'done'>('form')
const deployed = ref(0)
const deleted = ref<'none' | 'main' | 'rg'>('none')

const key = (t: number, s: number, f: number) => `${t}.${s}.${f}`
const val = (k: string, f: DemoField) => values.value[k] ?? f.value
const chk = (k: string, f: DemoField) => checks.value[k] ?? !!f.checked
const isOpen = (k: string) => showAll.value || open.value === k
const examCount = computed(() => d.value?.tabs.reduce((a, t) => a + t.sections.reduce((b, s) => b + s.fields.filter((f) => f.exam).length, 0), 0) ?? 0)

/** Clicking the row (not a control) toggles the exam note. Using a control always shows it. */
function onRow(e: MouseEvent, k: string, f: DemoField) {
  if (!f.exam) return
  if ((e.target as HTMLElement).closest('input, label, .pd-select, .pd-menu')) return
  open.value = open.value === k ? null : k
}
function reveal(k: string, f: DemoField) { if (f.exam) open.value = k }
function pick(k: string, v: string, f?: DemoField) { values.value[k] = v; menu.value = null; if (f) reveal(k, f) }
function toggleMenu(k: string, f: DemoField) { if (!f.options) return; menu.value = menu.value === k ? null : k; reveal(k, f) }
function go(i: number) { tab.value = i; open.value = null; menu.value = null }

function deploy() {
  if (!d.value) return
  phase.value = 'deploying'
  deployed.value = 0
  deleted.value = 'none'
  const step = () => {
    deployed.value++
    if (deployed.value < (d.value!.resources?.length ?? 0)) setTimeout(step, 450)
    else setTimeout(() => (phase.value = 'done'), 500)
  }
  setTimeout(step, 500)
}
function restart() { phase.value = 'form'; tab.value = 0; deleted.value = 'none' }
const gone = (goesWithMain: boolean) => deleted.value === 'rg' || (deleted.value === 'main' && goesWithMain)
</script>

<template>
  <div v-if="d" class="pd">
    <div class="pd-crumb">{{ d.breadcrumb.join('  ›  ') }}</div>
    <div class="pd-head">
      <h3 class="pd-title">{{ d.title }}</h3>
      <label class="pd-toggle"><input v-model="showAll" type="checkbox"> Show all {{ examCount }} 🎓 exam notes</label>
    </div>
    <p class="pd-intro">{{ d.intro }}</p>

    <template v-if="phase === 'form'">
      <div class="pd-tabs" role="tablist">
        <button v-for="(t, i) in d.tabs" :key="t.name" role="tab" :aria-selected="tab === i" :class="{ active: tab === i }" @click="go(i)">{{ t.name }}</button>
      </div>

      <div class="pd-body">
        <p v-if="d.tabs[tab].intro" class="pd-tabintro">{{ d.tabs[tab].intro }}</p>
        <section v-for="(s, si) in d.tabs[tab].sections" :key="s.title" class="pd-section">
          <h4>{{ s.title }}</h4>
          <p v-if="s.intro" class="pd-sintro">{{ s.intro }}</p>
          <div v-for="(f, fi) in s.fields" :key="f.label" class="pd-field" :class="{ exam: !!f.exam, open: isOpen(key(tab, si, fi)) }">
            <div class="pd-row" @click="onRow($event, key(tab, si, fi), f)">
              <div class="pd-label">
                {{ f.label }}
                <span v-if="f.exam" class="pd-cap" title="Exam concept: click">🎓</span>
              </div>
              <div class="pd-control">
                <!-- select -->
                <div v-if="f.kind === 'select'" class="pd-select" :class="{ static: !f.options }" @click="toggleMenu(key(tab, si, fi), f)">
                  <span>{{ val(key(tab, si, fi), f) }}</span><span class="pd-caret">⌄</span>
                  <ul v-if="menu === key(tab, si, fi) && f.options" class="pd-menu">
                    <li v-for="o in f.options" :key="o" :class="{ sel: o === val(key(tab, si, fi), f) }" @click.stop="pick(key(tab, si, fi), o, f)">{{ o }}</li>
                  </ul>
                </div>
                <!-- radio -->
                <div v-else-if="f.kind === 'radio'" class="pd-radios">
                  <label v-for="o in f.options" :key="o"><input type="radio" :name="key(tab, si, fi)" :checked="o === val(key(tab, si, fi), f)" @change="pick(key(tab, si, fi), o, f)"> {{ o }}</label>
                </div>
                <!-- check -->
                <label v-else-if="f.kind === 'check'" class="pd-check"><input type="checkbox" :checked="chk(key(tab, si, fi), f)" @change="checks[key(tab, si, fi)] = ($event.target as HTMLInputElement).checked; reveal(key(tab, si, fi), f)"> <span>{{ chk(key(tab, si, fi), f) ? 'Enabled' : 'Off' }}</span></label>
                <!-- info -->
                <div v-else-if="f.kind === 'info'" class="pd-info">{{ f.value }}</div>
                <!-- text -->
                <input v-else class="pd-text" :value="val(key(tab, si, fi), f)" @input="values[key(tab, si, fi)] = ($event.target as HTMLInputElement).value">
                <div v-if="f.help" class="pd-help">{{ f.help }}</div>
              </div>
            </div>
            <div v-if="f.exam && isOpen(key(tab, si, fi))" class="pd-exam">
              <span class="pd-exam-text" v-html="fmt(f.exam.text)" />
              <a v-if="f.exam.link" :href="withBase(f.exam.link)" class="pd-exam-link">📖 {{ f.exam.linkText ?? 'Read in notes' }} →</a>
            </div>
          </div>
        </section>
      </div>

      <div class="pd-foot">
        <button v-if="tab === d.tabs.length - 1" class="pd-btn primary" @click="deploy">{{ d.createLabel ?? 'Create' }}</button>
        <button v-else class="pd-btn primary" @click="go(d.tabs.length - 1)">Review + create</button>
        <template v-if="d.tabs.length > 1">
          <button class="pd-btn" :disabled="tab === 0" @click="go(tab - 1)">‹ Previous</button>
          <button class="pd-btn" :disabled="tab === d.tabs.length - 1" @click="go(tab + 1)">Next : {{ d.tabs[Math.min(tab + 1, d.tabs.length - 1)].name }} ›</button>
        </template>
      </div>
    </template>

    <!-- DEPLOY + DELETE EXPERIMENT -->
    <template v-else>
      <div class="pd-deploy-head">
        <span v-if="phase === 'deploying'" class="pd-spin">⏳</span><span v-else>✅</span>
        <strong>{{ phase === 'deploying' ? (d.resources?.length ? 'Deployment is in progress…' : 'Creating…') : (d.resources?.length ? 'Your deployment is complete' : 'Created') }}</strong>
        <span class="pd-muted">{{ d.deployNote ?? 'Azure Resource Manager is creating the resources' }}</span>
      </div>
      <template v-if="!d.resources?.length">
        <div v-if="phase === 'done' && d.result" class="pd-result">
          <div class="pd-result-title"><span class="pd-resicon">{{ d.result.icon }}</span> {{ d.result.title }}</div>
          <div class="pd-exam" v-html="fmt(d.result.text)" />
          <div class="pd-foot left"><button class="pd-btn" @click="restart">Start over</button></div>
        </div>
      </template>
      <div v-else class="sb-diagram">
        <div class="box rg">
          <div class="lbl">📦 Resource group "{{ d.resourceGroup }}" <small v-if="deleted === 'rg'">❌ deleted</small></div>
          <div class="pd-res">
            <div v-for="(r, i) in d.resources" v-show="i < deployed" :key="r.name" class="pd-resitem" :class="{ gone: gone(r.goesWithMain), main: r.main }">
              <span class="pd-resicon">{{ r.icon }}</span>
              <div><div class="pd-resname">{{ r.name }}</div><div class="pd-restype">{{ r.type }}</div><div class="pd-resnote">{{ r.note }}</div></div>
              <span v-if="gone(r.goesWithMain)" class="pd-x">deleted</span>
            </div>
          </div>
        </div>
      </div>
      <template v-if="phase === 'done' && d.resources?.length">
        <p class="pd-q"><strong>Experiment:</strong> what happens when you delete…</p>
        <div class="pd-foot left">
          <button class="pd-btn" :class="{ primary: deleted === 'main' }" @click="deleted = 'main'">🗑️ {{ d.deleteMainLabel }}</button>
          <button class="pd-btn" :class="{ primary: deleted === 'rg' }" @click="deleted = 'rg'">🗑️ Delete the resource group</button>
          <button v-if="deleted !== 'none'" class="pd-btn" @click="deleted = 'none'">↺ Undo</button>
          <button class="pd-btn" @click="restart">Start over</button>
        </div>
        <div v-if="deleted !== 'none'" class="pd-exam" v-html="fmt((deleted === 'main' ? d.afterDeleteMain : d.afterDeleteRg) ?? '')" />
      </template>
    </template>
  </div>
  <p v-else>Demo "{{ demo }}" not found.</p>
</template>

<style scoped>
.pd-result { margin-top: 6px; }
.pd-result-title { display: flex; gap: 8px; align-items: center; font-weight: 700; font-size: 15px; margin: 6px 0; }
.pd { --pd-blue: #0078d4; border: 1px solid var(--vp-c-divider); border-radius: 12px; padding: 14px 16px 16px; margin: 20px 0; background: var(--vp-c-bg); font-size: 14px; }
.pd-crumb { font-size: 12px; color: var(--vp-c-text-2); }
.pd-head { display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; margin-top: 4px; }
.pd-title { margin: 0 !important; font-size: 20px; border: 0 !important; padding: 0 !important; }
.pd-toggle { font-size: 13px; color: var(--vp-c-text-2); display: flex; gap: 6px; align-items: center; cursor: pointer; }
.pd-intro { margin: 6px 0 10px !important; color: var(--vp-c-text-2); font-size: 13px; }
.pd-tabs { display: flex; overflow-x: auto; border-bottom: 1px solid var(--vp-c-divider); gap: 2px; scrollbar-width: thin; }
.pd-tabs button { background: none; border: 0; border-bottom: 2px solid transparent; padding: 8px 10px; font-size: 13.5px; color: var(--vp-c-text-1); cursor: pointer; white-space: nowrap; }
.pd-tabs button.active { border-bottom-color: var(--pd-blue); color: var(--vp-c-brand-1); font-weight: 600; }
.pd-body { padding-top: 8px; }
.pd-tabintro { color: var(--vp-c-text-2); font-size: 13px; margin: 8px 0 !important; }
.pd-section h4 { font-size: 15px; margin: 18px 0 4px !important; }
.pd-sintro { font-size: 12.5px; color: var(--vp-c-text-2); margin: 0 0 8px !important; }
.pd-field { border-radius: 8px; margin: 2px -8px; padding: 0 8px; }
.pd-field.exam .pd-row { cursor: pointer; }
.pd-field.exam:hover { background: var(--vp-c-bg-soft); }
.pd-field.open { background: var(--vp-c-bg-soft); }
.pd-row { display: grid; grid-template-columns: minmax(150px, 34%) 1fr; gap: 12px; align-items: start; padding: 8px 0; }
.pd-label { font-size: 13.5px; padding-top: 5px; }
.pd-cap { margin-left: 4px; font-size: 13px; }
.pd-control { min-width: 0; }
.pd-select { position: relative; display: flex; justify-content: space-between; align-items: center; gap: 8px; border: 1px solid var(--vp-c-text-3); border-radius: 4px; padding: 5px 8px; cursor: pointer; background: var(--vp-c-bg); }
.pd-select.static { cursor: default; }
.pd-select span:first-child { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pd-caret { color: var(--vp-c-text-2); }
.pd-menu { position: absolute; z-index: 10; left: -1px; right: -1px; top: calc(100% + 2px); list-style: none; margin: 0 !important; padding: 4px 0 !important; background: var(--vp-c-bg); border: 1px solid var(--vp-c-divider); border-radius: 4px; box-shadow: 0 6px 18px rgba(0,0,0,.15); }
.pd-menu li { padding: 6px 10px; margin: 0 !important; cursor: pointer; }
.pd-menu li:hover, .pd-menu li.sel { background: var(--vp-c-brand-soft); }
.pd-radios { display: flex; flex-direction: column; gap: 4px; padding-top: 4px; }
.pd-radios label, .pd-check { display: flex; gap: 6px; align-items: center; cursor: pointer; }
.pd-check { padding-top: 5px; }
.pd-info { padding-top: 5px; color: var(--vp-c-text-2); }
.pd-text { width: 100%; border: 1px solid var(--vp-c-text-3); border-radius: 4px; padding: 5px 8px; background: var(--vp-c-bg); color: var(--vp-c-text-1); font-size: 14px; }
.pd-help { font-size: 12px; color: var(--vp-c-text-2); margin-top: 3px; }
.pd-exam { margin: 0 0 8px; padding: 10px 12px; border-left: 3px solid var(--vp-c-brand-1); background: var(--vp-c-brand-soft); border-radius: 0 8px 8px 0; font-size: 13.5px; line-height: 1.55; }
.pd-exam-text { white-space: pre-line; display: block; }
.pd-exam-link { display: inline-block; margin-top: 6px; font-weight: 600; font-size: 13px; }
.pd-foot { display: flex; gap: 8px; flex-wrap: wrap; border-top: 1px solid var(--vp-c-divider); padding-top: 12px; margin-top: 14px; }
.pd-foot.left { border-top: 0; padding-top: 0; margin-top: 6px; }
.pd-btn { border: 1px solid var(--vp-c-text-3); background: var(--vp-c-bg); color: var(--vp-c-text-1); border-radius: 4px; padding: 6px 14px; font-size: 13.5px; cursor: pointer; }
.pd-btn.primary { background: var(--pd-blue); border-color: var(--pd-blue); color: #fff; }
.pd-btn:disabled { opacity: .45; cursor: not-allowed; }
.pd-deploy-head { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; margin: 10px 0; font-size: 15px; }
.pd-muted { color: var(--vp-c-text-2); font-size: 13px; }
.pd-spin { display: inline-block; animation: pdspin 1.2s linear infinite; }
@keyframes pdspin { to { transform: rotate(360deg); } }
.pd-res { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 8px; }
.pd-resitem { position: relative; display: flex; gap: 10px; align-items: flex-start; border: 1px solid var(--vp-c-divider); background: var(--vp-c-bg); border-radius: 8px; padding: 8px 10px; transition: opacity .3s; animation: pdin .35s ease; }
.pd-resitem.main { border-color: var(--pd-blue); }
.pd-resitem.gone { opacity: .35; text-decoration: line-through; }
.pd-resicon { font-size: 22px; line-height: 1; }
.pd-resname { font-weight: 700; font-size: 13px; word-break: break-all; }
.pd-restype { font-size: 12px; color: var(--vp-c-brand-1); }
.pd-resnote { font-size: 12px; color: var(--vp-c-text-2); margin-top: 2px; }
.pd-x { position: absolute; top: 6px; right: 8px; font-size: 11px; font-weight: 700; color: var(--sb-bad); text-decoration: none; }
.pd-q { margin: 12px 0 6px !important; }
@keyframes pdin { from { opacity: 0; transform: translateY(4px); } }
@media (max-width: 560px) { .pd-row { grid-template-columns: 1fr; gap: 4px; } .pd-label { padding-top: 0; font-weight: 600; } }
</style>
