# Waris — Malaysian Islamic Inheritance Guide

**Hackathon project.** A web app that helps Malaysian Muslim families understand and organise inheritance under faraid, hibah and wasiat, to reduce family disputes.

> **Disclaimer on every results page:** "This tool is educational guidance only. It is not a fatwa or legal advice. Only the Syariah Court can issue a faraid certificate. Please consult a qualified scholar, Amanah Raya Berhad or a Syariah lawyer."

---

## Project context (for a new AI picking this up)

### What exists

The app is complete and builds without errors. All 4 unit tests pass. It has never been deployed — no Vercel project exists yet.

**Git log (3 commits):**
- `f3a4b76` — T1: scaffold Next.js 16 + Tailwind 4 + Vitest
- `3eed4e3` — T2: faraid engine (exact fractions) + 4 unit tests passing
- `c5fa33f` — T3–T9: calculator UI, asset register, checklist, hibah/wasiat, learn mode, i18n, README

### What is NOT done yet

- Not deployed anywhere (no live URL).
- No GitHub remote — the repo is local only at `C:\Users\adamh\.kiro\crew\workspace\waris`.
- The print-friendly summary page and Export as JSON button exist but the print CSS has not been tested on paper.
- No Vercel config file needed — Vercel auto-detects Next.js — but the GitHub push has not been done.

### Hard deadline

**15:30 today (Saturday 2026-12-19, Asia/Kuala Lumpur).** At time of writing it is about 12:10, so roughly 3h 20m left. Priority: get it on GitHub and deployed to Vercel first, then polish.

---

## Stack

| Thing | Detail |
|---|---|
| Framework | Next.js 16, App Router, TypeScript |
| Styling | Tailwind CSS 4, inline CSS variables |
| Tests | Vitest 5 |
| Data | localStorage + optional Supabase cloud sync |
| AI | **Nebius AI Studio** (OpenAI-compatible API) — /ask chat + document scan |
| Node | 18 or later (tested on 26) |
| Deploy target | Vercel (zero-config) |

---

## Hackathon sponsor tech

- **Nebius (AI) — two integrations:**
  1. *Ask AI* (`/ask`): Nebius AI Studio chat completions via a server-side route
     (`app/api/ask/route.ts`) — the key never reaches the browser, and the model is
     grounded with a system prompt containing the app's verified faraid/hibah/wasiat facts.
  2. *Document scan* (`app/api/scan/route.ts`): on the Asset Register, "Scan a document"
     sends a photo (land title, car card, bank/EPF statement) to Nebius's vision model
     (Qwen2.5-VL-72B), which extracts name / type / value / in-or-out-of-estate into a
     confirm-before-save form — so AI genuinely reduces data-entry work, not just chat.
  Set `NEBIUS_API_KEY` (see `.env.example`).
- **Supabase (database):** assets and checklist progress sync to a Supabase Postgres
  table (`waris_state`, one row per anonymous device id — no login). Saves are debounced
  and pushed via `app/api/sync/route.ts`; a fresh device pulls its state on first load.
  Optional — when not configured, the app runs fully locally. See `.env.example` for the
  one-table SQL setup.
- **Mobbin (UX):** The UI follows a mobile-first, single-column flow with clear
  hierarchy, progressive disclosure (expandable step-by-step working), consistent
  green palette, immediate feedback on every action (donut chart, animated amounts,
  progress bars, celebrations), empty states, and full EN/BM bilingual support —
  the polish standards popularised by Mobbin's reference patterns.

---

## Run locally

```bash
cd waris
npm install
npm run dev        # http://localhost:3000
npm test           # run faraid unit tests
npm run build      # production build check
```

---

## File structure

```
waris/
├── app/
│   ├── layout.tsx          # root layout
│   ├── page.tsx            # home page (links to all 5 features)
│   ├── calculator/page.tsx # faraid calculator
│   ├── assets/page.tsx     # asset register
│   ├── checklist/page.tsx  # next-steps checklist
│   ├── hibah/page.tsx      # hibah & wasiat checker
│   ├── learn/page.tsx      # learn mode (5 questions)
│   ├── ask/page.tsx        # Ask AI (Nebius-powered assistant)
│   └── api/
│       ├── ask/route.ts    # Nebius chat completions (server-side)
│       ├── scan/route.ts   # Nebius vision — document → asset extraction
│       └── sync/route.ts   # Supabase cloud sync (push/pull)
├── components/
│   ├── PageShell.tsx       # wraps every page: LangProvider + Nav
│   ├── Nav.tsx             # top nav bar + language toggle
│   ├── Disclaimer.tsx      # yellow disclaimer box
│   ├── HomeContent.tsx     # home page cards
│   ├── CalculatorContent.tsx  # faraid calculator UI
│   ├── AssetsContent.tsx   # asset register UI
│   ├── ChecklistContent.tsx   # checklist UI
│   ├── HibahContent.tsx    # hibah/wasiat checker UI
│   ├── LearnContent.tsx    # learn mode UI
│   ├── AskContent.tsx      # Ask AI chat UI
│   ├── storage.ts          # (lib) localStorage helpers + JSON export + change events
│   ├── cloud.ts            # (lib) Supabase sync client (push/pull/bootstrap)
├── lib/
│   ├── fraction.ts         # exact rational arithmetic (BigInt, no floats)
│   ├── faraid.ts           # faraid engine — the core Islamic inheritance logic
│   ├── i18n.ts             # all EN/BM strings
│   ├── storage.ts          # localStorage helpers + JSON export
│   └── LangContext.tsx     # React context for language toggle
├── __tests__/
│   └── faraid.test.ts      # 4 unit tests (all passing)
├── README.md
├── package.json
├── tsconfig.json
└── vitest.config.ts
```

---

## Features

### 1. Faraid Calculator (`/calculator`)
- User picks deceased gender, enters number of wives (or surviving husband), sons, daughters, father alive, mother alive.
- Optional: enter total estate value in RM to see RM amounts alongside fractions.
- Output: a table of exact fractions (e.g. 1/8, 7/12, 7/24) + expandable step-by-step working in plain language.
- If the case is outside the supported set, shows "This case needs a scholar or Syariah Court" with a reason.
- **Language-aware:** all labels and step text switch between EN and BM.

### 2. Asset Register (`/assets`)
- Add assets with name, type (Property / Vehicle / Cash / Investment / EPF / Other), value, and tag: "In estate" or "Outside estate (hibah/waqf/amanah)".
- Summary box shows total distributable estate (in-estate assets only).
- Export all data as `waris-data.json`.
- Saved to localStorage.

### 3. Next-Steps Checklist (`/checklist`)
- 7 steps: death certificate → sijil faraid → choose administration route → JKPTG / ARB / High Court → EPF claim.
- Each step shows the office, documents needed, tick-box to mark done.
- Progress counter at top.

### 4. Hibah & Wasiat Checker (`/hibah`)
- **Hibah tab:** asks if gift was documented and physically delivered; shows warnings if not.
- **Wasiat tab:** enter percentage of estate; warns if >33.33%; warns if wasiat is to a legal heir.

### 5. Learn Mode (`/learn`)
- 5 multiple-choice questions on faraid rules.
- Immediate feedback with explanation after each answer.
- Score and emoji result at the end, restart button.

### Language toggle
- EN/BM button in the top nav bar.
- All UI text, step-by-step working, warnings, and checklist text switch language.
- Language choice saved to localStorage.

---

## Faraid engine — key facts for a new AI

**File:** `lib/faraid.ts`

The engine uses exact BigInt fractions (never floating point). The `Fraction` class is in `lib/fraction.ts`.

### Supported heirs
- Husband (1) **or** wives (1–4) — not both
- Sons (0–n), daughters (0–n)
- Father (alive/not), mother (alive/not)

### Unsupported — returns `{ type: 'unsupported' }`
Siblings, grandparents, uncles/aunts, aul cases beyond the 4 tested ones, radd, Baitulmal.

### The 4 unit-tested cases (all passing ✅)

| Case | Input | Expected output |
|---|---|---|
| Husband dies: wife + 1 son + 1 daughter | wives=1, sons=1, daughters=1 | wife 1/8, son 7/12, daughter 7/24 |
| Husband dies: wife + 2 sons | wives=1, sons=2 | wife 1/8, each son 7/16 |
| Man dies: wife + father + mother + 1 son | wives=1, sons=1, fatherAlive, motherAlive | wife 1/8, father 1/6, mother 1/6, son 13/24 |
| Wife dies: husband + 2 full sisters | HeirInput has no "sisters" field → unsupported path | type === 'unsupported' |

### Order of calculation in `calculateFaraid()`
1. Spouse share (1/2 or 1/4 for husband; 1/4 or 1/8 total for wives, divided equally)
2. Parents (1/6 each when children exist; umariyyatan rule when no children + both parents + spouse)
3. Children as asabah (sons + daughters share residue; son = 2 × daughter)
4. Verify total = 1 exactly; if not, return unsupported

---

## Islamic and legal rules implemented

### Order of distribution
1. Burial costs (tajhiz)
2. Debts (hutang)
3. Wasiat — max 1/3 of net estate; not valid to a legal heir without other heirs' consent
4. Faraid on the residue

**Harta sepencarian** (jointly acquired marital property) is settled before faraid — the app notes this but does not calculate it automatically.

### Key rules
- EPF (KWSP): treated as part of the estate for faraid when there is no valid nomination.
- Sijil Faraid: only the Syariah Court issues it. It certifies heirs and shares but does NOT give authority to deal with assets.
- Administration routes (verified December 2026):
  - Any property (movable and/or immovable), ≤ RM5 million → JKPTG / District Land Office (Small Estates (Distribution) (Amendment) Act 2022, in force 15 July 2024)
  - No will or mixed assets → Amanah Raya Berhad (arb.com.my)
  - Large (> RM5 million) or contested → High Court
- Death registration: within 7 days at JPN (Births and Deaths Registration Act 1957, s 19(2)); Sabah/Sarawak also 7 days.
- EPF (KWSP): Muslim nominee = wasi (administrator) who must distribute under faraid; without nomination, ≤ RM25,000 paid directly, above requires court/ARB letter.
- Hibah: needs proof of intention AND physical delivery (qabd) during giver's lifetime. Land hibah must be registered at the Land Office.
- Wasiat: max 1/3; void to a legal heir without all other heirs' consent.

### Sources cited in app
- malaysia.gov.my — Division of Inheritance pages
- Amanah Raya Berhad — arb.com.my
- JAKIM — islam.gov.my
- KWSP — kwsp.gov.my
- JKPTG — jkptg.gov.my
- Quran 4:11–12

---

## Design
- Colour: dark green `#1B4332`, mid green `#2D6A4F`, light green `#52B788`, pale green `#D8F3DC`, cream `#F8F4EE`.
- Mobile-first, single column, 18px base font.
- Islamic geometric diagonal-line pattern in the header.
- CSS variables in `app/globals.css`. Tailwind 4 is installed but most styling uses inline styles and CSS variables directly for portability.
- No component library — plain HTML elements only.

---

## What to do next (suggested order before deadline)

1. `git remote add origin <your-github-url>` then `git push -u origin main` — get it on GitHub.
2. Import to Vercel at vercel.com/new — no config needed, auto-deploy.
3. Test on a real phone (mobile layout).
4. Test the language toggle end-to-end in BM.
5. Optional: add a print button that opens `window.print()` on the calculator results page.
6. Optional: wire the asset register's "Total distributable estate" figure into the calculator's estate field automatically.

---

## Known issues / things to watch
- The `next` plugin was removed from `tsconfig.json` because it was pinning the TypeScript target to ES2017 and breaking BigInt literal syntax. Direct `tsc` and Vitest work correctly without it.
- The `tsconfig.json` target is `ES2020` (required for BigInt). Do not lower it.
- Do not add BigInt literal syntax (the `n` suffix like `0n`, `1n`) — use `BigInt(0)`, `BigInt(1)` etc. instead, so the code stays compatible with Next.js's internal TS pipeline.
