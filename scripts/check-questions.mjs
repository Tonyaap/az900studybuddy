#!/usr/bin/env node
// Validates docs/data/questions/*.json against the schema in CLAUDE.md
// and checks that every noteLink resolves to an existing page + heading anchor.
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const docs = join(root, 'docs')
const qdir = join(docs, 'data', 'questions')

const DOMAINS = {
  'cloud-concepts': '1-cloud-concepts',
  'architecture-services': '2-architecture-services',
  'management-governance': '3-management-governance',
}
const TYPES = ['single', 'multi', 'yesno', 'match', 'hotspot']

// Same algorithm VitePress uses for heading ids (@mdit-vue/shared slugify)
const rControl = /[\u0000-\u001f]/g
const rSpecial = /[\s~`!@#$%^&*()\-_+=[\]{}|\\;:"'“”‘’<>,.?/]+/g
const rCombining = /[\u0300-\u036F]/g
const slugify = (s) =>
  s.normalize('NFKD').replace(rCombining, '').replace(rControl, '')
    .replace(rSpecial, '-').replace(/-{2,}/g, '-').replace(/^-+|-+$/g, '')
    .replace(/^(\d)/, '_$1').toLowerCase()

const anchorCache = new Map()
function anchorsFor(file) {
  if (anchorCache.has(file)) return anchorCache.get(file)
  const set = new Set()
  let inFence = false
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    if (/^\s*(```|~~~)/.test(line)) inFence = !inFence
    if (inFence) continue
    const m = line.match(/^#{1,6}\s+(.*?)\s*#*\s*$/)
    if (!m) continue
    let text = m[1]
    const custom = text.match(/\{#([^}]+)\}\s*$/)
    if (custom) { set.add(custom[1]); continue }
    text = text
      .replace(/<[^>]+>/g, '')                 // html tags / badges
      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1') // links
      .replace(/[`*_]/g, '')                   // inline formatting
    set.add(slugify(text))
  }
  anchorCache.set(file, set)
  return set
}

const errors = []
const warnings = []
const ids = new Map()
const counts = {}
const err = (q, msg) => errors.push(`${q.__file} › ${q.id ?? '(no id)'}: ${msg}`)
const isIdx = (n, len) => Number.isInteger(n) && n >= 0 && n < len
const isStrArr = (a, min = 1) => Array.isArray(a) && a.length >= min && a.every((s) => typeof s === 'string' && s.trim())

// Optional filter: `node scripts/check-questions.mjs architecture-services.json` checks only that file
const only = process.argv.slice(2).filter((a) => a.endsWith('.json')).map((a) => a.split('/').pop())
const files = (existsSync(qdir) ? readdirSync(qdir).filter((f) => f.endsWith('.json')) : [])
  .filter((f) => !only.length || only.includes(f))
if (!files.length) errors.push('No question files found in docs/data/questions')

for (const f of files) {
  let data
  try { data = JSON.parse(readFileSync(join(qdir, f), 'utf8')) }
  catch (e) { errors.push(`${f}: invalid JSON — ${e.message}`); continue }
  if (!Array.isArray(data)) { errors.push(`${f}: top level must be an array`); continue }

  for (const q of data) {
    Object.defineProperty(q, '__file', { value: f, enumerable: false })
    if (typeof q.id !== 'string' || !/^[a-z0-9-]+$/.test(q.id)) err(q, 'id must be kebab-case string')
    else if (ids.has(q.id)) err(q, `duplicate id (also in ${ids.get(q.id)})`)
    else ids.set(q.id, f)

    if (!DOMAINS[q.domain]) err(q, `unknown domain "${q.domain}"`)
    if (typeof q.topic !== 'string' || !/^[a-z0-9-]+$/.test(q.topic)) err(q, 'topic must be kebab-case')
    if (!TYPES.includes(q.type)) { err(q, `unknown type "${q.type}"`); continue }
    if (typeof q.stem !== 'string' || q.stem.trim().length < 10) err(q, 'stem missing/too short')
    if (typeof q.explanation !== 'string' || q.explanation.trim().length < 20) err(q, 'explanation missing/too short')
    if (![1, 2, 3].includes(q.difficulty)) err(q, 'difficulty must be 1, 2 or 3')
    if (!['seed', 'notes', 'coach'].includes(q.source)) err(q, 'source must be seed|notes|coach')
    if (q.trap !== undefined && typeof q.trap !== 'string') err(q, 'trap must be a string')
    if (q.pool !== undefined && q.pool !== 'exam') err(q, 'pool must be "exam" when set')
    if (q.scope !== undefined && q.scope !== 'deep') err(q, 'scope must be "deep" when set')
    if (q.scope === 'deep' && q.pool === 'exam') err(q, 'a deep question can\'t be in the exam pool (mocks skip deep questions)')

    let parts = 0 // how many options/statements/items/blanks, for breakdown key checks
    switch (q.type) {
      case 'single':
        if (!isStrArr(q.options, 2)) err(q, 'single needs options[] (>=2)')
        else if (!isIdx(q.answer, q.options.length)) err(q, 'answer must be a valid option index')
        parts = q.options?.length ?? 0
        break
      case 'multi':
        if (!isStrArr(q.options, 3)) err(q, 'multi needs options[] (>=3)')
        else if (!Array.isArray(q.answer) || q.answer.length < 2 || !q.answer.every((a) => isIdx(a, q.options.length)) || new Set(q.answer).size !== q.answer.length)
          err(q, 'multi answer must be >=2 unique valid indexes')
        else {
          const words = ['zero', 'one', 'two', 'three', 'four', 'five']
          const n = q.answer.length
          if (!new RegExp(`\\b(${n}|${words[n]})\\b`, 'i').test(q.stem)) warnings.push(`${f} › ${q.id}: stem should state how many to select (${n})`)
        }
        parts = q.options?.length ?? 0
        break
      case 'yesno':
        if (!isStrArr(q.statements, 2)) err(q, 'yesno needs statements[] (>=2)')
        else if (!Array.isArray(q.answer) || q.answer.length !== q.statements.length || !q.answer.every((a) => typeof a === 'boolean'))
          err(q, 'yesno answer must be boolean[] matching statements')
        parts = q.statements?.length ?? 0
        break
      case 'match':
        if (!isStrArr(q.items, 2)) err(q, 'match needs items[] (>=2)')
        if (!isStrArr(q.options, 2)) err(q, 'match needs options[] (>=2)')
        else if (!Array.isArray(q.answer) || q.answer.length !== q.items?.length || !q.answer.every((a) => isIdx(a, q.options.length)))
          err(q, 'match answer must have one valid option index per item')
        parts = q.items?.length ?? 0
        break
      case 'hotspot': {
        const n = (q.stem?.match(/___/g) || []).length
        if (!Array.isArray(q.blanks) || !q.blanks.length || !q.blanks.every((b) => isStrArr(b, 2))) err(q, 'hotspot needs blanks: string[][] (each >=2)')
        else if (n !== q.blanks.length) err(q, `stem has ${n} "___" but ${q.blanks.length} blanks`)
        else if (!Array.isArray(q.answer) || q.answer.length !== q.blanks.length || !q.answer.every((a, i) => isIdx(a, q.blanks[i].length)))
          err(q, 'hotspot answer must have one valid index per blank')
        parts = q.blanks?.length ?? 0
        break
      }
    }

    if (q.breakdown !== undefined) {
      if (typeof q.breakdown !== 'object' || Array.isArray(q.breakdown)) err(q, 'breakdown must be an object')
      else for (const k of Object.keys(q.breakdown)) if (!isIdx(Number(k), parts)) err(q, `breakdown key "${k}" out of range`)
    } else warnings.push(`${f} › ${q.id}: no breakdown`)

    // noteLink
    if (typeof q.noteLink !== 'string' || !q.noteLink.startsWith('/notes/')) err(q, 'noteLink must start with /notes/')
    else {
      const [path, anchor] = q.noteLink.split('#')
      const clean = path.replace(/\.(md|html)$/, '').replace(/\/$/, '/index')
      const file = join(docs, clean + '.md')
      if (!existsSync(file)) err(q, `noteLink page not found: ${clean}.md`)
      else if (anchor && !anchorsFor(file).has(anchor)) err(q, `noteLink anchor #${anchor} not found in ${clean}.md`)
      if (q.domain && DOMAINS[q.domain] && !path.startsWith(`/notes/${DOMAINS[q.domain]}/`))
        warnings.push(`${f} › ${q.id}: noteLink points outside its domain folder`)
    }

    const key = `${q.domain}`
    counts[key] ??= { total: 0, types: {}, exam: 0 }
    counts[key].total++
    if (q.pool === 'exam') counts[key].exam++
    counts[key].types[q.type] = (counts[key].types[q.type] || 0) + 1
  }
}

for (const [d, c] of Object.entries(counts))
  console.log(`  ${d.padEnd(24)} ${String(c.total).padStart(4)}  ${Object.entries(c.types).map(([t, n]) => `${t}:${n}`).join('  ')}  │ exam-pool:${c.exam} (${Math.round((c.exam / c.total) * 100)}%)`)
console.log(`  ${'TOTAL'.padEnd(24)} ${String(ids.size).padStart(4)}`)
if (warnings.length && process.argv.includes('--verbose')) console.warn('\nWarnings:\n  ' + warnings.join('\n  '))
else if (warnings.length) console.warn(`\n${warnings.length} warning(s) — run with --verbose to see them`)
if (errors.length) {
  console.error(`\n✖ ${errors.length} error(s):\n  ` + errors.join('\n  '))
  process.exit(1)
}
console.log('\n✔ question bank OK')
