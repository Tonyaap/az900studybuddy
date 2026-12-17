# StudyBuddy: AZ-900 notes and exam trainer

Goal: help colleagues **pass the real AZ-900 exam**. Microsoft's free practice assessment can be easier than the real exam, so the notes and questions here must be **accurate, precise about Microsoft's exact wording, and harder than the practice test**.

## Stack
- VitePress 1.6 site in `docs/`. Commands: `npm run dev`, `npm run build` (runs `npm run check` first), `npm run check`.
- Notes pages live in `docs/notes/<domain-dir>/*.md`. The sidebar is **generated automatically** from their frontmatter (`title`, `order`), so `config.mts` never needs editing when a page is added.
- The exam UI is made of Vue components in `docs/.vitepress/theme/components/`, with progress stored in the browser's localStorage.
- Questions live in `docs/data/questions/<domain>.json` (one JSON array per domain) and are validated by `scripts/check-questions.mjs`.

## Domains (skills outline as of July 20, 2026)
| id | dir | weight |
|---|---|---|
| `cloud-concepts` | `1-cloud-concepts` | 25–30% |
| `architecture-services` | `2-architecture-services` | 35–40% |
| `management-governance` | `3-management-governance` | 30–35% |

Exam facts: score 700/1000 to pass, about 40–60 questions, 45 minutes.

## Notes page conventions
```md
---
title: Cloud service types
order: 3
outline: deep
---
# Cloud service types
> Skills outline: *Describe cloud service types* (Domain 1)
```
- Use comparison **tables** whenever two or more things get confused (IaaS/PaaS/SaaS, Policy/RBAC/Locks, LRS/ZRS/GRS/GZRS...).
- Callouts:
  - `::: danger EXAM TRAP` for classic wrong-answer bait
  - `::: tip Remember` for mnemonics
  - `::: info Keywords` for "if the question says X, the answer is Y"
  - `::: warning Correction` for things courses or older study material get wrong (state the wrong claim, then the fix)
- Use H2/H3 headings that are stable, because questions link to their anchors (`#heading-slug`).
- Use current product names (Microsoft **Entra ID**, not Azure AD). Mention the old name once where it helps recognition.
- Fact-check anything uncertain against learn.microsoft.com. Accuracy matters more than anything else.

## Question schema
Every question has `id` (unique, e.g. `cc-svc-007`), `domain`, `topic` (kebab-case, e.g. `service-types`), `type`, `stem`, `answer`, `explanation`, `noteLink` (`/notes/<dir>/<page>#anchor`, which must resolve), `difficulty` (1–3) and `source` (`seed` | `notes` | `coach`). Optional fields: `breakdown` (an object keyed by option, statement, item or blank index, `"0"`, `"1"`, … giving why each one is right or wrong), `trap` (one-line exam trap; must make sense on its own, because the last-minute sheet shows it without the question), `pool: "exam"` and `scope: "deep"`.

**Deep questions:** `"scope": "deep"` marks detail beyond what the AZ-900 skills outline is likely to test (for example AKS pricing tiers). They stay in Drill (Smart, New only, Weak only, Random) but are left out of Exam sprint, mock exams and the last-minute sheet.

**Exam pool:** questions with `"pool": "exam"` are hidden from Drill until they've appeared once in a mock exam, so the mock's *fresh-question score* measures transfer to never-seen questions, which is what predicts the real exam. Aim for about 20% per topic. `npm run assign-pool` tops each topic up to 20% and is idempotent; run it after adding questions.

| type | extra fields | answer |
|---|---|---|
| `single` | `options: string[]` | `number` (index) |
| `multi` | `options: string[]`; the stem must say how many ("Select two.") | `number[]` |
| `yesno` | `statements: string[]` (usually 3) | `boolean[]` |
| `match` | `items: string[]`, `options: string[]` (options may be reused or unused, and extras are encouraged) | `number[]`, the option index for each item |
| `hotspot` | `blanks: string[][]`; the `stem` contains one `___` per blank | `number[]`, the chosen index per blank |

The stem and other text may use `**bold**` and `` `code` ``.

Question-writing rules:
- Write distractors that are **real Azure services or plausible terms**, never joke options.
- Test the confusing boundaries: "which is NOT", the scope of inheritance, exact numbers (copies, days, SLA minutes), and similar-sounding services.
- Mirror real exam phrasing: "You need to … What should you use?", "Each correct answer presents a complete solution", Yes/No series.
- Always fill in `breakdown` for every option and statement, and add `trap` when there is one.
- **Fewer, more varied questions.** Write 3–5 questions per concept, each from a *different angle or format*. Rewordings of the same fact add little (research shows transfer is weakest to "rearranged cues"). Add questions only for facts that no existing question tests yet; aim for at most about 5 per notes section.
- Run `npm run assign-pool`, then `npm run check`, after editing.

## Workflow (slash commands)
- `/study-notes`: format the raw notes in `inbox/` into the notes pages.
- `/make-questions <topic|domain|all>`: generate questions from the notes pages.
- `/coach`: analyse an exported `progress.json` and target weak spots.

## Study method (evidence-based, built into the app)
- **Retrieval practice and spacing:** Drill with Leitner boxes (1 → 3 → 7 → 21 days).
- **Confidence ratings:** Sure, Unsure or Guessed. A lucky guess isn't mastery, and a wrong answer while sure is flagged as a misconception and comes first.
- **Same-session retests:** misses and guesses come back once at the end of the session.
- **Interleaving:** mixed-topic sessions by default, with topics spread so the same one rarely comes twice in a row.
- **Fresh-question score:** mocks prefer never-seen questions (exam pool first) and report accuracy on them separately.
