---
title: Exam trainer
outline: false
---

<script setup>
import { withBase } from 'vitepress'
</script>

# Exam trainer

A good score on Microsoft's free practice assessment **doesn't guarantee a pass**: the real exam can feel harder. This trainer is built to close that gap:

- **Every real question type:** multiple choice, "select two", **Yes/No series**, **drag & drop** matching and **hotspot** sentence completion.
- **Distractors are real Azure services** that sound alike (Policy vs RBAC vs Locks, Service Health vs Resource Health vs Azure status...).
- **Strict grading:** a Yes/No series only counts if *all three* answers are right.
- **Every answer is explained.** You see why the right answer is right *and* why each wrong one is wrong, with a link back to the notes.
- **Built on learning research:** retrieval practice, spaced repetition, confidence ratings, same-session retests, mixed topics, and a held-back pool of never-seen questions for mocks.

## Suggested routine

| Phase | What to do | Goal |
|---|---|---|
| **0. Pretest** | *Before* watching a video section: [Drill](/exam/drill?mode=unseen) 🆕 New only on its topics. Getting things wrong now makes you learn more from the video | Prime your brain |
| **1. Learn** | Watch the section or read the [notes](/notes/), then drill that topic | Understand it |
| **2. Drill daily** | 15–25 question 🧠 Smart drill, **All topics (mixed)**, 20–30 min a day | Spaced repetition does the rest |
| **3. Fix gaps** | [Weak spots](/exam/weak-spots): ⚠️ confident errors first, then the worst topics | No red topics |
| **4. Simulate** | [Full mock exam](/exam/mock): 50 questions, 45 min | **3 mocks in a row ≥ 850, fresh-question score ≥ 80%** |
| **5. Book it** | Then book the real exam 🎉 | |

## Last days before the exam

Only a few days left? Skip the routine above and don't try to finish every question. Do this instead:

1. [Drill](/exam/drill) in 🏁 **Exam sprint**: it spends your time on the domains and topics where you lose the most exam points, and skips details the exam is unlikely to ask.
2. Do [Microsoft's practice assessment](https://aka.ms/AZ900-PA) and review only what you got wrong.
3. Read your [last-minute sheet](/exam/last-minute): every mistake you've made, one line each.

## Be honest with the confidence buttons

After answering, pick **✅ Sure**, **🤔 Unsure** or **🎲 Guessed**:
- A **lucky guess** counts as *not learned*, so it comes back. Otherwise your progress looks better than it is.
- **Wrong while sure** is a **misconception**. These are the most valuable mistakes to fix, so they come back first.
- **Unsure but right** won't move up a level until you're sure.

Misses and guesses are **retested at the end of the same session**, because a correction sticks better when you retrieve it again soon.

## Why mock exams hold questions back

Scoring 96% on practice questions you've seen before mostly measures *recognising* those questions. To measure real understanding, about **20% of every topic is hidden from Drill** and only shows up in mock exams. Mocks always use never-seen questions first, and the results show your **fresh-question score** separately. That's the number that predicts exam day.

::: tip Don't reread, retrieve
Rereading the notes feels productive but has little effect. Use the notes to **look something up after a miss**, and save the cheat sheet for the day before the exam.
:::

<div class="sb-row" style="margin-top:24px">
  <a class="sb-btn primary big" :href="withBase('/exam/drill')">🧠 Drill</a>
  <a class="sb-btn big" :href="withBase('/exam/mock')">⏱️ Mock exam</a>
  <a class="sb-btn big" :href="withBase('/exam/weak-spots')">🎯 Weak spots</a>
</div>
