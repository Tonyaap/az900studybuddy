#!/usr/bin/env node
// Marks ~20% of each topic's questions as `"pool": "exam"`: hidden from Drill until they've
// appeared in a mock exam, so mock scores measure transfer to never-seen questions.
// Idempotent: existing exam-pool questions stay; only tops topics up to the target.
// Usage: node scripts/assign-exam-pool.mjs [--ratio 0.2] [--dry]
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'

const qdir = join(dirname(fileURLToPath(import.meta.url)), '..', 'docs', 'data', 'questions')
const ratio = Number(process.argv[process.argv.indexOf('--ratio') + 1]) || 0.2
const dry = process.argv.includes('--dry')
const h = (s) => createHash('sha1').update(s).digest().readUInt32BE(0)

for (const f of readdirSync(qdir).filter((x) => x.endsWith('.json'))) {
  const qs = JSON.parse(readFileSync(join(qdir, f), 'utf8'))
  const topics = new Map()
  for (const q of qs) if (q.scope !== 'deep') topics.set(q.topic, [...(topics.get(q.topic) ?? []), q])
  let added = 0
  const report = []
  for (const [topic, list] of topics) {
    const target = list.length >= 4 ? Math.max(1, Math.round(list.length * ratio)) : 0
    const inPool = list.filter((q) => q.pool === 'exam')
    const typesInPool = new Map()
    for (const q of inPool) typesInPool.set(q.type, (typesInPool.get(q.type) ?? 0) + 1)
    // candidates: prefer difficulty 2-3 and a spread of question types; stable order via hash
    const candidates = list.filter((q) => q.pool !== 'exam')
      .sort((a, b) => (a.difficulty === 1) - (b.difficulty === 1) || h(a.id) - h(b.id))
    while (inPool.length < target && candidates.length) {
      candidates.sort((a, b) => (typesInPool.get(a.type) ?? 0) - (typesInPool.get(b.type) ?? 0) || (a.difficulty === 1) - (b.difficulty === 1) || h(a.id) - h(b.id))
      const q = candidates.shift()
      q.pool = 'exam'
      inPool.push(q)
      typesInPool.set(q.type, (typesInPool.get(q.type) ?? 0) + 1)
      added++
    }
    report.push(`${topic} ${inPool.length}/${list.length}`)
  }
  console.log(`${f}: +${added} → ${qs.filter((q) => q.pool === 'exam').length}/${qs.length} in exam pool\n   ${report.join(' · ')}`)
  if (!dry && added) writeFileSync(join(qdir, f), JSON.stringify(qs, null, 2) + '\n')
}
