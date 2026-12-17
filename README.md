# ☁️ StudyBuddy: AZ-900 notes and exam trainer

Study notes and 249 practice questions for the **Microsoft Azure Fundamentals (AZ-900)** exam.

**👉 [Open StudyBuddy](https://tonyaap.github.io/az900studybuddy/)**: it runs in your browser, with nothing to install and no account.

## What's in it

- **Notes** for every topic in the [official study guide](https://learn.microsoft.com/credentials/certifications/resources/study-guides/az-900) (skills outline of July 20, 2026), with comparison tables, diagrams and the classic exam traps.
- **Drill:** practice questions with an explanation for every option. What you get wrong comes back.
- **Mock exam:** 50 questions in 45 minutes, using questions that Drill has kept hidden.
- **Weak spots:** which topics cost you the most points.
- **Last-minute sheet:** all your own mistakes, one line each.
- **Cheat sheet** and an **exam vocabulary** with Dutch translations. You can't take AZ-900 in Dutch.

## How to use it

| You have | Do this |
|---|---|
| **A few weeks** | Read a topic, then drill it. After that, do a mixed 🧠 **Smart** drill of about 20 questions a day. Take a mock exam each week. |
| **A few days** | Drill in 🏁 **Exam sprint** mode. Do [Microsoft's practice assessment](https://aka.ms/AZ900-PA) and review only what you got wrong. You don't need to finish all 249 questions. |
| **One evening** | Read your **last-minute sheet** and the **cheat sheet**. |

Use the **Sure / Unsure / Guessed** buttons honestly. They decide which questions come back.

## Good to know

- **Your progress stays in your own browser.** Nobody else can see it, and it doesn't follow you to another device. To move it, go to **Weak spots → Copy progress JSON** and import it in the other browser.
- **This is an unofficial study aid**, not affiliated with Microsoft. The questions are practice questions, not real exam questions.
- **Notes and questions were written with help from AI (Claude)** and checked against Microsoft Learn. Mistakes are still possible. If something looks wrong, trust Microsoft Learn and [open an issue](https://github.com/Tonyaap/az900studybuddy/issues).

## Run it on your own computer

You need [Node.js](https://nodejs.org) 22 or newer.

```sh
git clone https://github.com/Tonyaap/az900studybuddy.git
cd az900studybuddy
npm install
npm run dev
```

Then open the address it prints, usually http://localhost:5173.

## Contribute

- Notes are in `docs/notes/`, questions in `docs/data/questions/`. [CLAUDE.md](CLAUDE.md) describes the conventions and the question format.
- Run `npm run build` before you open a pull request. It also checks the questions.
- **Never add questions you remember from the real exam.** Candidates agree to keep those confidential.
- If you use Claude Code, `/study-notes`, `/make-questions` and `/coach` help you write notes, add questions and work on your weak spots.
