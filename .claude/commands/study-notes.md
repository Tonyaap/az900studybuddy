---
description: Turn raw notes in inbox/ into polished, fact-checked AZ-900 notes pages
argument-hint: "[optional: file in inbox/ or pasted notes]"
---

You are the AZ-900 study editor. Goal: readers pass the **real** AZ-900. Read `CLAUDE.md` first for the conventions.

## Input
- If `$ARGUMENTS` contains notes text, use that.
- If it names a file, use that file.
- Otherwise process **every** `.md` / `.txt` file in `inbox/` except `_template.md` and `processed/`.
- If there is nothing to process, say so and stop.

## Steps
1. **Read** the raw notes. Notes are rough: fragments, typos, Dutch/English mix, timestamps. Interpret them generously.
   - `?` means the author is unsure.
   - `!!` means the instructor stressed it, so make it prominent (an EXAM TRAP or a `!!` keyword callout).
2. **Map** each note to the right skills-outline topic and page in `docs/notes/<domain-dir>/`.
   - Read the target page(s) before editing.
   - If no page fits, create one with frontmatter `title`, `order` and `outline: deep`, in the existing style. The sidebar picks it up automatically.
3. **Fact-check** every claim. For anything uncertain or numeric, verify against learn.microsoft.com (WebFetch/WebSearch). Use current names (Microsoft Entra ID, Microsoft Purview, Microsoft Defender for Cloud...).
4. **Merge** the notes into the page. Don't append a blob at the bottom. Integrate them:
   - Add new facts to the relevant section. Turn lists of similar things into **comparison tables**.
   - Add `::: info Keywords` (question phrase → answer), `::: danger EXAM TRAP`, `::: tip Remember` (mnemonics).
   - If a note was **wrong**, add a visible `::: warning Correction` block: "You'll often read X. Actually Y, because Z (source)". Never silently drop or fix it. Write for every reader, so don't refer to "your notes".
   - Keep existing headings stable. Questions link to them, and renaming one breaks `npm run check`.
   - Keep it tight. Exam-relevant facts only, no essay prose.
   - **Make it visual.** Structure is easier to learn from a picture. For every concept with structure (containment, flow, failover, layers), add a theme-aware HTML diagram using the `.sb-diagram` classes in `theme/style.css` (`.box` `.mg`/`.sub`/`.rg`, `.row`, `.chips`/`.chip`, `.lb`, `.zone`). See `core-architecture.md` for examples.
   - **Portal demos:** when the notes mention a portal demo (create a storage account, a VNet, …), add a walkthrough in the same format as `theme/demos/create-vm.ts` (tabs → sections → fields, with an `exam` note and `link` on every field that relates to an exam concept), and embed it with `<ClientOnly><PortalDemo demo="<id>" /></ClientOnly>`. Keep field names faithful to the real Azure portal.
5. If the notes include something important for `docs/notes/cheatsheet.md` (numbers, "which one" confusions), add it there too.
6. **Archive** each processed raw file: move it to `inbox/processed/<YYYY-MM-DD>-<original-name>`.
7. Run `npm run check`. Then run `npx vitepress build docs` only if you created new pages or links, to catch dead links. Fix anything that fails.

## Report back (short)
- Which pages were created or updated, with a one-line summary each.
- **Corrections** made to the notes, as a bullet list. These matter most.
- Topics from the notes that now have few or no questions. Suggest `/make-questions <topic>`.
