# Architecture

> How Momentum OS is built and why — the simplest structure that still takes the product seriously.

For *what* the product is and why the score was cut, see `SPEC_BRIEF.md` and `DECISIONS.md`. This file covers the technical shape only.

## Stack + rationale

- **Next.js 15.5 (App Router)** — `package.json` pins `next@15.5.19`. Server Components are the default; the daily deck and the signals strip render on the server from static data with no client JS shipped for read-only views. *Reasoned inference:* a local-first, no-auth, no-backend instrument has almost no need for a client framework runtime on first paint, so the App Router's server-first default is a fit, not overhead.
- **TypeScript (strict)** — the data model (`lib/types.ts`) is the contract. Strict mode is non-negotiable: the entire differentiator is an *un-editable, faithful* record, and `tsc` is the cheapest guard against silently dropping or mistyping a field. *Verified fact:* `pnpm run typecheck` runs `tsc --noEmit` as a gate.
- **Tailwind v4** — `@tailwindcss/postcss@4`. Styling lives next to markup; no separate CSS architecture to maintain for a single-surface app. *Personal preference.*
- **shadcn-style hand-placed primitives** — we use `class-variance-authority`, `clsx`, and `tailwind-merge` (the shadcn idiom) but **did NOT run the shadcn CLI**. *Reasoned inference:* the CLI is a scaffolding convenience that adds a `components.json`, a registry coupling, and a pile of primitives we have not earned the need for. We hand-place the two or three primitives we actually use. The cost of copying a button by hand is trivial; the cost of an unused generated design system is permanent drag. See *Anti-overengineering* below.
- **Vitest 4** — `pnpm run test` runs `vitest run`. Chosen over Jest: native ESM (`"type": "module"`), zero extra transform config, fast watch. The unit-test surface is the pure signals engine, which needs no DOM.

## Diagram (text)

```
  localStorage ("momentum-os:v1")     mock-data/history.ts (fictional, /preview only)
        |                                   |
        v                                   v
  lib/repository.ts (fail-safe seam)  ------+
        |
        v
  lib/{types,signals,week,export,date}.ts   <- pure domain. No I/O, no React.
        |                                      Deterministic, total, no aggregate score.
        v
  app/ routes (/, /review, /settings, /preview)
        |
        v
  components/ (deck, review, settings, ui)   <- render + capture input; persistence
        |                                       invisible (no toasts, no streaks)
        v
        UI (mobile-first, installable PWA)

  one direction for facts:  store -> repository -> domain -> UI
  writes go back only through repository invariants (immutability, append-once)
```

## Major components

- **`lib/` — framework-free pure domain.** `lib/types.ts` is the single TypeScript contract (note: *no `Score` type, by design*). `lib/signals.ts` is the brain: `keystoneProtection`, `topPrioritySlip`, `tradeOffNamingRate`, `compoundingNeglectDays`, `plannedVsCompleted`. Every function is pure, deterministic, and total (handles empty input and missing fields). No React import, no I/O — it is portable and testable in isolation.
- **`mock-data/` — fictional sample history** (`history.ts`, a typed TS module). Feeds ONLY the non-persisted `/preview` route so a new user can see what a record looks like; it never enters the real ledger (ADR-0011). *Hard boundary:* no real, health, financial, or client data lives here (`SECURITY_AND_PRIVACY.md`).
- **`app/` — routes.** `/` (interactive deck), `/review` (Weekly Confrontation), `/settings` (preferences), `/preview` (read-only sample). Server components where possible; the stateful surfaces are client components under `components/`.
- **`components/` — presentation + capture.** `deck/`, `review/`, `settings/` client components own input capture and hand persistence to the repository; `ui/` primitives are pure render. Signal computation stays in `lib/` — components never derive facts themselves.

## Data flow (one direction)

`repository (localStorage)` → `lib` pure domain → `app/` routes → `components/` → screen; writes return only through repository invariants (past-day immutability, append-once reviews).

Data flows down, never up. Signals are **derived at read time, never stored** — there is no place to persist or game an aggregate. *Reasoned inference:* a strictly unidirectional flow with a pure middle is the cheapest way to keep the record faithful: the only thing that can change a fact is the underlying entries.

## Testing approach

- **Pure logic via Vitest, TDD.** `lib/signals.ts` is the unit-test surface and the place where correctness actually matters (a wrong slip-streak count discredits the whole instrument). Each function's contract — empty array, undefined fields, window boundaries — is a test case. *Verified fact:* the functions are written to be total specifically so these tests are exhaustive and fast.
- **Build + typecheck + lint as gates.** `pnpm run check` = `typecheck && lint && test && build` — one command, green-on-all is the merge bar for every PR.
- **jsdom + Testing Library (shipped with PR #2).** Component tests opt into jsdom per-file (`@vitest-environment jsdom`); pure-logic tests stay in the fast node env. Interaction tests cover the deck (empty-first, priority cap, fail-safe recovery, end-of-day answer, orphaned leverage kind), the weekly review (close-week verdict, optional commitment, clear-removes-row, recovery-mode twin), preferences, the record ledger, and the export escape hatch (byte-exact). 104 tests total.

## Extension path (largely shipped)

The one deliberate seam is the **`MomentumRepository` interface** (`lib/repository.ts`) — the single forward-looking indirection in the codebase.

1. **Shipped (PR #2):** the `localStorage`-backed repository — empty-first, fail-safe (typed `LoadResult`, write-once corrupt backup, non-throwing save), with a past-day immutability invariant (ADR-0011).
2. **Shipped (PR #2):** one-tap JSON + Markdown export (`lib/export.ts`) so the ledger survives a cleared cache.
3. **Shipped (PRs #3/#4):** the Weekly Confrontation — `WeeklyReview` append-once verdicts, schema v1→v2 migration, pure week math in `lib/week.ts` (ADR-0012).
4. **Shipped (PR #8):** preferences — every opinionated default editable at `/settings`, persisted through the repository (ADR-0015).
5. **Remaining (optional, post-pilot):** a sync/backend implementation drops in behind the *same* interface with no call-site changes — that is why the seam earned its place.

## Anti-overengineering decisions

Each line below is a thing we deliberately did **not** build, and the trigger that would change that.

- **No state library** (Redux/Zustand/etc.). Slice 1 is read-only server-rendered. Earn it back only if client state outgrows React's own primitives.
- **No DB / ORM.** Local-first, single user, no server. Mock JSON now; `localStorage` behind the repository seam next. A DB only appears behind the existing interface, if sync is ever built.
- **No momentum score / no aggregate scalar.** *Cut after a 4-lens critique (Goodhart/surrogation):* a self-derived number is the vanity metric we reject. Signals stay raw and non-aggregated. There is intentionally no `Score` type to even hold one. See `DECISIONS.md`.
- **No design-system build.** shadcn idiom by hand, no CLI, no `components.json`, no registry, no generated primitives we don't use.
- **No premature abstraction.** Tracks (training, learning, leverage, project) are optional un-scored fields, not modules. No health/training advice path exists — *tracking only, by hard boundary*. We earn structured tracks back only after proven repeated use.
- **The repository seam is the ONLY forward-looking indirection.** It earns its place because two concrete, near-term needs — export and optional sync — both depend on persistence being swappable, and retrofitting that across read sites later is the expensive path. One justified seam; nothing else speculative.

*Open question:* whether a Playwright smoke of the built app earns its place post-pilot (jsdom covers component behavior today; nothing exercises the real built bundle beyond `next build`).
