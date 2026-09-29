# PROJECT_EXPORT — live status snapshot

> Purpose: the one file a new session (human or agent) reads to know exactly where the
> project stands. Update it in any PR that changes behavior, entities, or scope
> (docs-sync rule, `CLAUDE.md` §10). Last updated: **2026-07-13** (operating-model:
> Dependabot config adopted, guard hook declined — ADR-0020).
> A dated, portfolio-facing audit lives at root [`PROJECT_EXPORT.md`](../PROJECT_EXPORT.md)
> (control-center format, 2026-07-12); this file is the live one when they disagree.

## What this is

Momentum OS — a **weekly decision-accountability instrument with a frictionless daily
input**. Differentiator: **longitudinal self-confrontation** with your own un-editable
record. Not a habit tracker, not a score, not AI-authored insight. Local-first Next.js 15
PWA; no backend, no auth, no analytics. First user: the owner.

## Current state: MVP + record-gap fixes complete — pilot restart pending

| Milestone | Status |
|---|---|
| GitHub PRs #1–#13 (skeleton → record view + hardening + test gaps) | ✅ all merged to `main` |
| Quality gate (typecheck + lint + 104 tests + build, lint inside `check`) | ✅ green |
| Production deploy (Vercel, auto from `main`) + installable PWA | ✅ live — `momentum-os-seven.vercel.app` (verified) |
| Read-only optimization audit (`docs/AUDIT-2026-07.md`) + portfolio export (root `PROJECT_EXPORT.md`) | ✅ done |
| Record-gap fixes (pilot feedback ①) | ✅ both merged: persistence (PR #10, ADR-0017) + Record view (PR #11, ADR-0018) |
| CI/gate hardening + postcss (PR #12) · test-gap closure + decision ⑤ (PR #13, ADR-0019) | ✅ merged |
| Operating-model: Dependabot config (guard hook evaluated + declined, ADR-0020) | 🔨 **this PR** |
| **7-day pilot restart** (`PROJECT_CHARTER.md` criteria, `docs/PILOT_GUIDE.md`) | ⏳ **owner action — the real next milestone** (first week, 2026-07-05, voided by feedback ①) |
| Phase 2 wishlist | 🚧 parked behind a *valid* pilot (`BACKLOG.md` §4) |

## Shipped surface (what a user can do today)

- `/` — interactive Daily Command Deck: keystone, explicit trade-off, ≤cap priorities,
  optional leverage/compounding/energy/note, end-of-day keystone-protected binary,
  self-record strip (facts, no score), minimum-viable-day note, JSON/Markdown export.
- `/review` — Weekly Confrontation: close the oldest unreviewed elapsed week with an
  append-once verdict + why; optional at-most-one commitment (carry-forward supported).
- `/record` — **Your record**: read-only, in-app view of your own past days rendered
  verbatim (newest-first, immutable, no score) plus your once-only weekly verdicts; the
  differentiator made visible. Empty-first; fails safe into recovery (ADR-0018).
- `/settings` — editable labeled defaults: priority cap (1–5), week start, leverage prompts.
- `/preview` — clearly-labeled, non-persisted sample week.
- Persistence: `localStorage` (`momentum-os:v1`), schema v2 with v1→v2 migration,
  fail-safe corrupt-recovery (write-once backup, never silent wipe), past-day immutability,
  empty-first (no seeded fiction). Autosave is **best-effort durable**: the app requests
  persistent storage (`navigator.storage.persist()`, ADR-0017) so the browser keeps the
  ledger out of the eviction pool, shows a quiet "Saves automatically · on this device"
  signal, and nudges home-screen use to avoid the iOS Safari-tab storage silo. Export
  remains the only guaranteed backup.

## Architecture at a glance

`localStorage → lib/repository (fail-safe seam) → lib/{types,signals,week,export,date}
(pure, TDD) → app/ routes → components/`. 104 tests (node env for pure logic, per-file
jsdom for interaction). CI runs the full gate on every PR; Vercel builds previews per PR
and production from `main`. Details: `ARCHITECTURE.md`, `DATA_MODEL.md`.

## Decision record (ADR index — full text in `DECISIONS.md`)

| ADR | Decision |
|---|---|
| 0001 | Stack: Next 15.5 + TS strict + Tailwind v4 + Vitest; shadcn idiom, no CLI |
| 0002 | **No momentum score** (Goodhart/surrogation — the founding cut) |
| 0003 | One core loop + thin daily input, not six modules |
| 0004 | Differentiator = longitudinal self-confrontation (not tone, not AI) |
| 0005 | Health/training = tracking only, never advice (hard boundary) |
| 0006 | Local-first; repository seam is the only forward-looking indirection |
| 0007 | Slice 1 read-only from seed (superseded by 0011's empty-first for the real store) |
| 0008 | Superpowers plugin deferred; disciplines baked into `.claude/` instead |
| 0009 | Thesis is a hypothesis with pre-registered success/kill criteria |
| 0010 | Every opinionated default is an editable, labeled preference |
| 0011 | Persistence: empty-first, fail-safe recovery, invisible autosave |
| 0012 | WeeklyReview append-once entity; schema v1→v2 migration; optional commitment |
| 0013 | Installable PWA as the designed retrieval cue |
| 0014 | Graceful re-entry = silence + the strip; re-entry banner deliberately NOT built |
| 0015 | Preferences UI; week-start future-only; cap non-destructive |
| 0016 | Audit outcome: docs-sync rule, SPEC_BRIEF historical, hardening PRs queued |
| 0017 | Durable/trusted persistence (pilot-feedback pt.1): request persistent storage, "saves automatically" signal, home-screen hint |
| 0018 | In-app Record view (pilot-feedback pt.2): read-only `/record` — own past days verbatim + weekly verdicts; no score |
| 0019 | Load-validation semantics: entries corrupt-recover, preferences default-fill (decision ⑤) |
| 0020 | Operating-model: Dependabot adopted; PreToolUse guard hook declined (solo-review, earns-its-place) |

## Decisions PENDING (owner)

> Pilot feedback ① drove two PRs, both merged: durable/trusted persistence (PR #10,
> ADR-0017) and the in-app Record view (PR #11, ADR-0018). The owner answered decisions
> #2–#6; each is **recorded in the PR that implements it**, to keep each PR to one concern.

1. **Pilot restart date** — the record-gap fixes (PRs #10/#11) that voided week 1 are
   merged; the restart (day-0 setup per `docs/PILOT_GUIDE.md`, paper baseline, date) is
   the project's real next milestone. Owner action.
2. **LICENSE** — recorded/added in the dedicated LICENSE PR.
3. **Repo security settings** (Dependabot alerts + secret-scanning push protection) — owner
   GitHub-UI action (done: alert #1 fired). `.github/dependabot.yml` ships in this PR.
4. **Auto-merge for docs-only PRs on green CI** — owner GitHub-UI action.
5. **Preferences-validation semantics** — ✅ pinned: default-fill (ADR-0019, PR #13).
6. **Post-pilot:** which Phase 2 item (if any) earns an ADR — decided from a *valid* pilot's
   evidence (`BACKLOG.md` §4).

## Queued work (agent-side, small PRs)

**Record-gap PRs first (pilot feedback ①) — the differentiator must be visible and the
ledger safe before a valid pilot:**

1. **Durable/trusted persistence (ADR-0017):** request persistent storage, "saves
   automatically" signal, home-screen hint. ✅ merged (PR #10).
2. **In-app Record view (ADR-0018):** read-only `/record` rendering the owner's own
   past days verbatim (reuse `DailyDeck`), immutable, no score, empty-first; surfaces past
   weekly verdicts. ✅ merged (PR #11).

**Then the audit hardening PRs (`docs/AUDIT-2026-07.md` §11–12), unchanged in substance:**

3. **CI/gate hardening:** `permissions: contents: read`, SHA-pinned actions,
   job timeout + concurrency-cancel, `packageManager` pin, lint folded into
   `pnpm run check`, postcss ≥8.5.10 override (closes Dependabot alert #1).
   ✅ merged (PR #12).
4. **Test-gap closure (ADR-0019):** export-buttons tests (recovery escape hatch,
   byte-exact), weekly-review recovery tests, migration edges — invalid preferences →
   **default-fill** (decision #5). ✅ merged (PR #13).
5. **Operating-model (ADR-0020, this PR):** `.github/dependabot.yml` (npm + actions,
   weekly, advisory). PreToolUse guard hook built + reviewed, then **declined** on
   earns-its-place grounds (solo owner reviews every command). ⏳ in review.
6. **LICENSE:** add MIT + `package.json` license field + ADR (decision #2). ← last queued.
7. **Optional (post-pilot):** CSP headers; automated a11y smoke.

## Key metrics (verified 2026-07-13)

- Tests: **104/104 green** · Gate: green · Open PRs: 1 (dependabot, this) · Open TODO/FIXME in code: 0
- Dependencies: 6 runtime, 15 dev (lockfile committed, frozen in CI) — no new deps;
  `pnpm audit --prod` clean (postcss override)
- First Load JS: ~102–121 kB per route; all routes static/client-local (now incl. `/record`)
- Docs: 13 root + 5 in `docs/` — refreshed and coherent as of this snapshot
