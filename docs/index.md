---
layout: home
hero:
  name: AZ-900
  text: Notes and exam trainer
  tagline: Short, visual notes for every exam topic, plus practice questions that aim to be harder than Microsoft's practice test.
  actions:
    - theme: brand
      text: Start a drill
      link: /exam/drill
    - theme: alt
      text: Take a mock exam
      link: /exam/mock
    - theme: alt
      text: Read the notes
      link: /notes/
features:
  - icon: 📝
    title: Notes for every topic
    details: Comparison tables, diagrams, exam keywords and the classic traps, following the official skills outline.
    link: /notes/
  - icon: 🧠
    title: Drill with spaced repetition
    details: Questions you miss come back first, and mastered ones fade out. Every answer explains why each option is right or wrong.
    link: /exam/drill
  - icon: ⏱️
    title: Real-exam mock
    details: A 45-minute timer, the official domain weights, every real question type (Yes/No, drag & drop, hotspot) and strict scoring out of 1000.
    link: /exam/mock
  - icon: 🎯
    title: Weak-spot radar
    details: See which topics are costing you points and drill them directly. Your progress stays in your own browser.
    link: /exam/weak-spots
---

<ClientOnly>
  <ProgressDashboard />
</ClientOnly>
