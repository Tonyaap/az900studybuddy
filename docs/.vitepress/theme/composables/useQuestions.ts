import type { Domain, Question, Response } from './types'

const modules = import.meta.glob('../../../data/questions/*.json', { eager: true, import: 'default' }) as Record<string, Question[]>

export const allQuestions: Question[] = Object.values(modules).flat()
export const byId = new Map(allQuestions.map((q) => [q.id, q]))

export const DOMAINS: { id: Domain; name: string; short: string; weight: [number, number] }[] = [
  { id: 'cloud-concepts', name: 'Describe cloud concepts', short: 'Cloud concepts', weight: [25, 30] },
  { id: 'architecture-services', name: 'Describe Azure architecture and services', short: 'Architecture & services', weight: [35, 40] },
  { id: 'management-governance', name: 'Describe Azure management and governance', short: 'Management & governance', weight: [30, 35] },
]
/** More detail than the real exam is likely to test. */
export const isDeep = (q: Question) => q.scope === 'deep'
export const domainName = (d: string) => DOMAINS.find((x) => x.id === d)?.short ?? d

export const TYPE_LABELS: Record<string, string> = {
  single: 'Multiple choice',
  multi: 'Multiple select',
  yesno: 'Yes / No series',
  match: 'Drag & drop',
  hotspot: 'Hotspot',
}

/** Topic id → readable label ("storage-redundancy" → "Storage redundancy"). */
const ACRONYMS: Record<string, string> = { iac: 'IaC', arm: 'ARM', vm: 'VM', vms: 'VMs', rbac: 'RBAC', iaas: 'IaaS', paas: 'PaaS', saas: 'SaaS', arc: 'Arc' }
export const topicLabel = (t: string) =>
  t.split('-').map((w, i) => ACRONYMS[w] ?? (i === 0 ? w[0].toUpperCase() + w.slice(1) : w)).join(' ')

export function topicsFor(domain?: string) {
  const set = new Map<string, Domain>()
  for (const q of allQuestions) if (!domain || q.domain === domain) set.set(q.topic, q.domain)
  return [...set.entries()]
    .map(([id, d]) => ({ id, domain: d, label: topicLabel(id) }))
    .sort((a, b) => DOMAINS.findIndex((x) => x.id === a.domain) - DOMAINS.findIndex((x) => x.id === b.domain) || a.label.localeCompare(b.label))
}

/** Empty response for a question. */
export function emptyResponse(q: Question): Response {
  switch (q.type) {
    case 'single': return null
    case 'multi': return []
    case 'yesno': return q.statements.map(() => null)
    case 'match': return q.items.map(() => null)
    case 'hotspot': return q.blanks.map(() => null)
  }
}

export function isAnswered(q: Question, r: Response): boolean {
  if (r === null || r === undefined) return false
  if (q.type === 'single') return typeof r === 'number'
  if (q.type === 'multi') return Array.isArray(r) && r.length === q.answer.length
  return Array.isArray(r) && (r as unknown[]).every((v) => v !== null && v !== undefined)
}

/** Fraction of parts correct (0..1). Strict exam grading uses `=== 1`. */
export function partialScore(q: Question, r: Response): number {
  if (r === null || r === undefined) return 0
  switch (q.type) {
    case 'single': return r === q.answer ? 1 : 0
    case 'multi': {
      const sel = new Set(r as number[])
      const ans = new Set(q.answer)
      if (sel.size === ans.size && [...ans].every((a) => sel.has(a))) return 1
      const hits = [...sel].filter((s) => ans.has(s)).length
      const wrong = sel.size - hits
      return Math.max(0, (hits - wrong) / ans.size)
    }
    case 'yesno':
    case 'match':
    case 'hotspot': {
      const arr = r as unknown[]
      const ans = q.answer as unknown[]
      return ans.filter((a, i) => arr[i] === a).length / ans.length
    }
  }
}
export const isCorrect = (q: Question, r: Response) => partialScore(q, r) === 1

export function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/**
 * Pick `n` questions weighted by official domain percentages (midpoints), spread across topics.
 * `rank(q)` sets preference: lower tiers are picked first (e.g. 0 = never-seen exam-pool question,
 * 1 = never seen, 2+ = seen, by staleness). Within a tier, picks rotate across topics.
 */
export function sampleExam(n: number, rank: (q: Question) => number = () => 0, pool: Question[] = allQuestions): Question[] {
  const mids = DOMAINS.map((d) => (d.weight[0] + d.weight[1]) / 2)
  const total = mids.reduce((a, b) => a + b, 0)
  const quotas = mids.map((m) => Math.round((m / total) * n))
  quotas[1] += n - quotas.reduce((a, b) => a + b, 0) // fix rounding on the biggest domain

  const picked: Question[] = []
  DOMAINS.forEach((d, i) => {
    // one bucket per topic, each sorted best-first (tier, then random)
    const byTopic = new Map<string, { q: Question; r: number }[]>()
    for (const q of pool.filter((x) => x.domain === d.id)) {
      const list = byTopic.get(q.topic) ?? []
      list.push({ q, r: rank(q) + Math.random() * 0.5 })
      byTopic.set(q.topic, list)
    }
    const buckets = [...byTopic.values()].map((b) => b.sort((a, c) => a.r - c.r))
    const taken = new Map<number, number>()
    const out: Question[] = []
    while (out.length < quotas[i]) {
      let best = -1
      for (let bi = 0; bi < buckets.length; bi++) {
        if (!buckets[bi].length) continue
        if (best < 0) { best = bi; continue }
        const tierA = Math.floor(buckets[bi][0].r), tierB = Math.floor(buckets[best][0].r)
        const usedA = taken.get(bi) ?? 0, usedB = taken.get(best) ?? 0
        if (tierA < tierB || (tierA === tierB && (usedA < usedB || (usedA === usedB && Math.random() < 0.5)))) best = bi
      }
      if (best < 0) break
      out.push(buckets[best].shift()!.q)
      taken.set(best, (taken.get(best) ?? 0) + 1)
    }
    picked.push(...out)
  })
  if (picked.length < n) picked.push(...shuffle(pool.filter((q) => !picked.includes(q))).slice(0, n - picked.length))
  return spreadTopics(shuffle(picked))
}

/**
 * Interleave: reorder so the same topic rarely appears twice in a row
 * (mixing similar topics trains you to tell them apart). Keeps the list's overall priority order roughly intact.
 */
export function spreadTopics(list: Question[], window = 6): Question[] {
  const a = list.slice()
  for (let i = 1; i < a.length; i++) {
    if (a[i].topic !== a[i - 1].topic) continue
    for (let j = i + 1; j < Math.min(a.length, i + window); j++) {
      if (a[j].topic !== a[i - 1].topic) { const [x] = a.splice(j, 1); a.splice(i, 0, x); break }
    }
  }
  return a
}

/** Tiny safe inline formatter: escapes HTML, then **bold** and `code`. */
export function fmt(s: string): string {
  return s
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
}
