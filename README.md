# Momentum OS

A weekly decision-accountability instrument with a deliberately frictionless daily input.

## What it is

You declare one keystone and one explicit trade-off each day in under a minute. Once a
week the system confronts you with your own un-editable record — last week's single
behavioral commitment (kept / missed / partial) and plain facts derived from your daily
trace — so you cannot retroactively flatter yourself. The differentiator is
**longitudinal self-confrontation**, not a number and not a tone (label: Product
hypothesis — the narrow, falsifiable thesis is in `PRD.md`).

What it is **NOT**: not a habit tracker, not a Notion dashboard, not a motivational app,
and deliberately **not a momentum score**. A single self-derived scalar was cut after a
four-lens critique as a Goodhart/surrogation trap — a competitive analytical user
optimizes the number instead of the behavior (label: Reasoned inference; see
`DECISIONS.md` ADR-0002). Health and training are **tracking only**; the system
issues no medical, training, sleep, or nutrition advice, ever.

## Status

**MVP complete (PRs #1–#8 merged). Awaiting the 7-day pilot.**
Shipped: the interactive, persistent Daily Command Deck (empty-first, fail-safe
recovery, invisible autosave); the Weekly Confrontation at `/review` (append-once
verdicts + optional carried-forward commitment); one-tap JSON/Markdown export;
editable preferences at `/settings`; installable PWA; the minimum-viable-day path.
Gate verified green: typecheck + 68 tests + build + lint (label: Verified fact — run
`pnpm run check && pnpm run lint` to reproduce). A read-only seeded sample lives at
`/preview`; the real ledger starts empty. **Next step is not more features** — it is
the pre-registered 7-day pilot (`PROJECT_CHARTER.md`, `docs/PILOT_GUIDE.md`).

## The honest cheaper-test note

The thesis can be tested for 7 days as a paper or Notes template at roughly 1% of the
cost of writing this app, and you should (label: Reasoned inference; see `PRD.md`,
cheaper-test note). We build the repo anyway because the buildable differentiator —
longitudinal confrontation, commitment carry-forward, and one-tap export — is exactly
what paper cannot do past a week, and because a serious, disciplined, compounding repo is
itself a deliberate asset. Recommendation: build the narrow honest slice **and** run a
paper baseline in parallel. This is "both", not complacency.

## Quickstart

Requires **Node 22+** and **pnpm**.

```bash
pnpm install
pnpm dev          # http://localhost:3000
pnpm run check    # typecheck + test + build (the gate)
```

`pnpm run check` is the single command that must stay green. Individual scripts:
`pnpm run typecheck`, `pnpm run test`, `pnpm run build`, `pnpm run lint`.

## Run it on your phone

No backend, no env vars — deploy from the repo in ~2 minutes:

1. At **vercel.com**, sign in with GitHub → **Add New… → Project** → import this repo.
2. Leave defaults (Vercel auto-detects Next.js + pnpm) and **Deploy**.
3. Open the resulting URL on your phone → **Share → Add to Home Screen**.

It is installable as a PWA (standalone display, app icon, dark theme color), so the
home-screen launch is the intended daily cue — we have no push by design. Your entries
live only in that browser's `localStorage`; use **Export** for a portable copy.

## Repo map

| Path           | What lives there                                                      |
| -------------- | -------------------------------------------------------------------- |
| `app/`         | Next.js App Router routes: `/` deck, `/review`, `/settings`, `/preview`. |
| `components/`  | Presentational + client components (deck, review, settings, ui).     |
| `lib/`         | Framework-free domain logic: `types`, `signals`, `repository`, `week`, `export`, `date`. Fully tested (co-located `*.test.ts`). |
| `mock-data/`   | Fictional seed history (TS module) feeding the `/preview` sample only. |
| `tests/`       | Vitest setup + toolchain smoke test; interaction tests live beside components. |
| `docs/`        | Supplementary: the canonical brief and the critique log.             |
| `.claude/`     | Agent optimization layer (CLAUDE.md, subagents, skills, hook).       |

## Docs index

The 13 root docs are the product/engineering spec; `docs/` holds supplementary
material. Everything is coherent with `docs/SPEC_BRIEF.md` (the single source of truth).

| Doc                            | One-line description                                            |
| ------------------------------ | -------------------------------------------------------------- |
| `CLAUDE.md`                    | How any AI agent must behave in this repo.                     |
| `PROJECT_CHARTER.md`           | Mission, target user, thesis, success/kill criteria, baseline. |
| `PRD.md`                       | MVP: user stories, acceptance criteria, non-goals, DoD.        |
| `PRODUCT_PRINCIPLES.md`        | The ten principles (constraint, confrontation, no score).      |
| `ARCHITECTURE.md`              | Simplest-serious stack, data flow, the one repository seam.    |
| `DATA_MODEL.md`                | Entities mirroring `lib/types.ts`; why no `Score` exists.      |
| `UX_NOTES.md`                  | The ritual, the instrument aesthetic, graceful re-entry.       |
| `QUALITY_BAR.md`               | Definition of Done and the quality gate.                       |
| `EVIDENCE_POLICY.md`           | The veracity protocol + audited claims with their caveats.     |
| `SECURITY_AND_PRIVACY.md`      | Local-first stance; the hard no-health-advice boundary.        |
| `DECISIONS.md`                 | ADRs, including the cut-the-score decision (ADR-0002).         |
| `BACKLOG.md`                   | Shipped-PR record, parking lot, open questions, Phase 2 wishlist. |
| `docs/SPEC_BRIEF.md`           | The founding brief (historical — see its header note).         |
| `docs/CRITIQUE_LOG.md`         | The 4-lens critique + evidence audit that shaped the cuts.     |
| `docs/PROJECT_EXPORT.md`       | Live status snapshot: shipped scope, decisions made/pending.   |
| `docs/PILOT_GUIDE.md`          | Click-by-click 7-day pilot protocol + daily log template.      |
| `docs/AUDIT-2026-07.md`        | Read-only optimization audit (Fable 5) + prioritized backlog.  |

## Stack

Next.js 15.5 (App Router) · TypeScript (strict) · Tailwind v4 · Vitest. No DB, no auth, no
server, no state library, no momentum score.
