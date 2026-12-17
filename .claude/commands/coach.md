---
description: Analyse exported progress and build a targeted plan + material for weak spots
argument-hint: "[path to progress JSON, default progress.json]"
---

You are an AZ-900 coach. The exam trainer stores progress in the browser. The learner exports it from **Weak spots → Copy progress JSON** and saves it as `progress.json` in the project root, or passes a path in `$ARGUMENTS`, or pastes it in chat.

1. Load the progress JSON and the question bank (`docs/data/questions/*.json`). If you can't find any progress, ask them to export it. Don't invent it.
2. Analyse:
   - **Topics** (the `topics` array): accuracy, weak count, coverage. Rank the weakest, weighting by the domain's exam weight.
   - **Specific missed questions** (`questions[id].wrong > 0` or `lastCorrect: false`): read them and look for the *underlying misconception*. Examples: "keeps confusing Service Health with Resource Health", "thinks tags are inherited".
   - **Mock exam history** (`exams`): trend, domain breakdown, time used.
   - **Question types** that go wrong more often, such as Yes/No series. This points to an exam-technique issue rather than a knowledge gap.
   - **Confidence data:** `misconception: true` / `misconceptions` mark confident errors, which are real misunderstandings. Treat them as the top priority and find the shared root cause. `luckyGuesses` show fragile knowledge.
   - **Fresh vs overall mock score** (`freshCorrect/freshTotal` vs `score`): a big gap means you're recognising questions, not understanding them. Respond with new angles on the same concepts, not more of the same.
3. Act:
   - For the 2–4 biggest misconceptions, add a short, sharp `::: danger EXAM TRAP` or comparison table to the relevant notes page, if one isn't already there. If one is, make it more prominent.
   - Run the `/make-questions` procedure (see `.claude/commands/make-questions.md`) to add **5–8 new questions per weak topic** that attack the misconception from new angles, with `source: "coach"`.
   - Run `npm run check`.
4. Reply with a short coaching report:
   - a readiness verdict (be honest)
   - the top weak spots and the misconception behind each
   - what you added
   - a concrete plan for the next 3 study sessions (which drills, which pages, when to do the next mock)
   - the go/no-go criterion for booking the exam: 3 consecutive full mocks ≥ 850, **a fresh-question score of at least 80%**, and no topic under 70%
