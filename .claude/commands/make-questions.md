---
description: Generate hard, real-exam-style AZ-900 questions from the notes pages
argument-hint: "<topic | domain | page path | all> [count]"
---

You write exam questions for this AZ-900 trainer. Microsoft's free practice test is too easy, so these must match or **exceed** the difficulty of the real exam. Read `CLAUDE.md` for the schema and the rules.

Target: `$ARGUMENTS`. It can be:
- a topic id (e.g. `storage-redundancy`)
- a domain id (`cloud-concepts` | `architecture-services` | `management-governance`)
- a notes page path
- `all`

An optional number sets the count. **Default: gaps only, at most about 5 per topic.** Write questions only for facts in the notes that no existing question tests yet. For `all`, fill the topics with the fewest questions first. More rewordings of an already-tested fact add little; a different angle or format adds a lot.

## Steps
1. Read the relevant notes page(s) and the existing questions in `docs/data/questions/<domain>.json`.
   - Count the questions per topic and per type.
   - Note what is already covered so you don't write near-duplicates. Test a *different* angle on the same fact instead.
2. Write the new questions, appending them to the domain file:
   - **Mix of types:** about 35% single, 15% multi, 25% yesno (3 statements), 12% match, 13% hotspot. Favour types the topic is light on.
   - **Difficulty:** mostly 2–3. Use real exam phrasing ("You need to… What should you use?", "Each correct answer presents a complete solution", "Select **two**.").
   - **Distractors** must be real Azure services or plausible terms, ideally the thing people confuse with the answer.
   - **Hard patterns:**
     - "which is NOT"
     - scope and inheritance (locks vs tags vs policy vs RBAC)
     - exact numbers (copies, days, depth limits)
     - a Yes/No series where 2 of 3 statements are subtly false
     - match questions with extra unused options
     - "minimise cost" or "minimise administrative effort" qualifiers
   - Every question needs a `breakdown` for every option/statement/item/blank, a solid `explanation` and a `trap` where one exists.
   - `noteLink` must point to the exact heading that teaches the fact. If the fact isn't in the notes yet, **add it to the notes first**.
   - `id`: continue the existing prefix pattern with a unique number. Use `source: "notes"`, or `"coach"` when called from /coach.
3. **Verify every answer.** For anything not 100% certain, check learn.microsoft.com. If it's still ambiguous, drop the question. A wrong answer key is worse than no question.
4. Run `npm run assign-pool`, which keeps about 20% of each topic in the exam-only pool for mock exams. Then run `npm run check` and fix all errors.

Report: how many questions were added per topic and type, plus any notes you had to extend.
