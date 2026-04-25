# Deutsch Lernen

A1/A2 German grammar practice app with a Serbian UI. Built with Vite + React + TypeScript.

## Features

- 16 grammar categories across A1 (10) and A2 (6) — articles, all four cases, verb conjugation, modal verbs, Perfekt, prepositions, separable verbs, pronouns, adjective declension, comparison, plurals, word order.
- 4 question types: multiple choice, fill-in-the-blank, match pairs, build sentence.
- Two-step feedback: first wrong attempt shows a contextual hint and lets you retry; second wrong attempt locks the question and reveals the full grammar rule.
- Gender color-coding: <span style="color:#1e3a8a">der</span> / <span style="color:#b91c1c">die</span> / <span style="color:#166534">das</span> / <span style="color:#6b21a8">die (pl)</span>.
- Choose session length (5 / 10 / 20 questions), questions shuffled per session.
- Mistakes queue and best-score per category persisted in `localStorage`.
- Dedicated review mode that pulls only previously-missed questions.

## Run

```bash
npm install
npm run dev      # dev server at http://localhost:5173
npm run build    # type-check + production build to dist/
npm run preview  # preview the production build
```

## Adding a new category

1. Drop a JSON file into `public/data/questions/` following the schema used by the existing banks (uniform across all four question types).
2. Add an entry under the matching level in `public/data/categories.json` with `id`, `title`, `subtitle`, `file`.

That's it — no code changes needed.

## Layout

```
src/
├─ main.tsx                 # entry; mounts <App/> and imports global styles
├─ App.tsx                  # view state machine
├─ styles.css               # global stylesheet (cream theme, gender colors)
├─ types.ts                 # Question discriminated union + AppState
├─ lib/
│  ├─ storage.ts            # localStorage load/save
│  ├─ categories.ts         # fetch index + per-category bank
│  ├─ scoring.ts            # checkAnswer for each question type
│  └─ gender.tsx            # (m)/(f)/(n)/(pl) → gender chips as JSX
└─ components/
   ├─ Dashboard.tsx
   ├─ LengthPicker.tsx
   ├─ TestRunner.tsx
   ├─ ResultScreen.tsx
   ├─ ReviewQueue.tsx
   └─ questions/
      ├─ MCQ.tsx
      ├─ Fill.tsx
      ├─ Match.tsx
      └─ Build.tsx

public/data/
├─ categories.json          # level → category index
└─ questions/*.json         # 16 modular question banks
```
