import { defineConfig, type DefaultTheme } from 'vitepress'
import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const docsDir = join(dirname(fileURLToPath(import.meta.url)), '..')
const notesDir = join(docsDir, 'notes')

/** Read `title` / `order` from a markdown file's frontmatter (falls back to first H1 / filename). */
function meta(file: string) {
  const src = readFileSync(file, 'utf8')
  const fm = src.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? ''
  const get = (k: string) => fm.match(new RegExp(`^${k}:\\s*(.+)$`, 'm'))?.[1].trim().replace(/^['"]|['"]$/g, '')
  const title = get('title') ?? src.match(/^#\s+(.+)$/m)?.[1] ?? file.split('/').pop()!.replace(/\.md$/, '')
  const order = Number(get('order') ?? 99)
  return { title, order }
}

/** Sidebar auto-generated from docs/notes/<n-domain>/*.md so new pages appear without config edits. */
function notesSidebar(): DefaultTheme.SidebarItem[] {
  if (!existsSync(notesDir)) return []
  const groups: DefaultTheme.SidebarItem[] = []
  for (const dir of readdirSync(notesDir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()) {
    const full = join(notesDir, dir)
    const index = join(full, 'index.md')
    const groupTitle = existsSync(index) ? meta(index).title : dir
    const pages = readdirSync(full)
      .filter((f) => f.endsWith('.md') && f !== 'index.md')
      .map((f) => ({ f, ...meta(join(full, f)) }))
      .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title))
      .map((p) => ({ text: p.title, link: `/notes/${dir}/${p.f.replace(/\.md$/, '')}` }))
    groups.push({
      text: groupTitle,
      collapsed: false,
      link: existsSync(index) ? `/notes/${dir}/` : undefined,
      items: pages,
    })
  }
  const extras = readdirSync(notesDir)
    .filter((f) => f.endsWith('.md') && f !== 'index.md')
    .map((f) => ({ f, ...meta(join(notesDir, f)) }))
    .sort((a, b) => a.order - b.order)
    .map((p) => ({ text: p.title, link: `/notes/${p.f.replace(/\.md$/, '')}` }))
  return [{ text: 'Overview', link: '/notes/' }, ...extras, ...groups]
}

const examSidebar: DefaultTheme.SidebarItem[] = [
  {
    text: 'Exam trainer',
    items: [
      { text: 'Start here', link: '/exam/' },
      { text: 'Drill (learn mode)', link: '/exam/drill' },
      { text: 'Mock exam (timed)', link: '/exam/mock' },
      { text: 'Weak spots', link: '/exam/weak-spots' },
      { text: 'Last-minute sheet', link: '/exam/last-minute' },
    ],
  },
]

const base = `${process.env.BASE_PATH ?? ''}/`

export default defineConfig({
  title: 'StudyBuddy',
  description: 'AZ-900 notes + exam trainer',
  base, // '/' locally, '/<repo>/' on GitHub Pages
  cleanUrls: true,
  lastUpdated: false,
  srcExclude: ['data/**'],
  head: [['link', { rel: 'icon', type: 'image/svg+xml', href: `${base}favicon.svg` }]],
  markdown: {
    container: { tipLabel: 'Remember', warningLabel: 'Watch out', dangerLabel: 'EXAM TRAP', infoLabel: 'Keywords' },
  },
  themeConfig: {
    logo: undefined,
    siteTitle: '☁️ StudyBuddy · AZ-900',
    nav: [
      { text: 'Notes', link: '/notes/', activeMatch: '/notes/' },
      { text: 'Cheat sheet', link: '/notes/cheatsheet' },
      { text: 'Drill', link: '/exam/drill' },
      { text: 'Mock exam', link: '/exam/mock' },
      { text: 'Weak spots', link: '/exam/weak-spots' },
    ],
    sidebar: {
      '/notes/': notesSidebar(),
      '/exam/': examSidebar,
    },
    outline: { level: [2, 3] },
    search: { provider: 'local' },
    docFooter: { prev: 'Previous', next: 'Next' },
    footer: { message: 'Unofficial study aid, not affiliated with Microsoft. Pass mark: 700 / 1000.' },
  },
})
