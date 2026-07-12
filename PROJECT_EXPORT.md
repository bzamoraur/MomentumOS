# PROJECT_EXPORT — Momentum OS (portfolio audit)

> **Point-in-time audit for the portfolio control center, dated 2026-07-12.**
> Produced by a full ordered read (DECISIONS.md → code → charter/PRD/backlog/quality-bar →
> README) plus a fresh gate run. The **live, continuously-synced status snapshot is
> [`docs/PROJECT_EXPORT.md`](./docs/PROJECT_EXPORT.md)** (docs-sync rule, `CLAUDE.md` §10);
> when the two disagree, the `docs/` file is current and this audit is historical.
> Labels: **VERIFIED** = ran or traced during this audit · **CLAIMED** = asserted in
> docs/by owner, not independently confirmed.

## 1. Snapshot

- **Name:** Momentum OS
- **Date:** 2026-07-12
- **One-liner:** a local-first PWA that confronts you weekly with your own un-editable
  record — one keystone + one explicit trade-off a day, no score, nothing to game.
- **Stage:** **working** — MVP complete and deployed, in real (single-user) use by the
  owner. Not "production" in any multi-user sense; the pre-registered 7-day pilot that
  would validate the thesis was started 2026-07-05, then paused after day-1 feedback and
  is pending restart (see §4).

## 2. What this repo contains

**Plain language:** a personal accountability instrument. Each morning you write the one
thing that defines the day and what you are deliberately *not* doing; each evening you tap
whether you protected it. Once a week it shows your own trail back to you — verbatim,
un-editable — and asks you to grade last week's single commitment honestly. There is
deliberately no score, no streaks, no AI, no cloud: the product's entire bet is that your
own record, kept honest, changes behavior better than a dashboard.

It is equally a **process artifact**: 18 ADRs, a binding `CLAUDE.md`, three tuned
subagents, two skills, an evidence policy with an audited claim set, and a pre-registered
pilot protocol — the repo demonstrates a disciplined AI-driven build, not just an app.

**Tech stack:** Next.js 15.5 (App Router, all routes static), TypeScript strict,
Tailwind v4, Vitest 4 (+ Testing Library/jsdom per-file), pnpm 10, GitHub Actions CI,
Vercel hosting. 6 runtime deps, no state library, no DB, no auth, no server. 79 tracked
files.

## 3. What works today

**VERIFIED (ran or traced in this audit, at commit `ff20b7f` = `main` + PR #11):**

- **Quality gate green:** `pnpm run check` → typecheck ✓, **89/89 tests** (12 files) ✓,
  production build ✓ (all routes static, First Load JS 102–121 kB); `pnpm run lint` ✓.
- **Routes:** `/` interactive persistent deck · `/review` append-once weekly verdicts +
  optional carried-forward commitment · `/record` read-only verbatim history + past
  verdicts (PR #11, open at audit time) · `/settings` editable labeled preferences ·
  `/preview` clearly-badged fictional sample.
- **Persistence invariants (traced + tested):** schema v2 with v1→v2 migration; fail-safe
  corrupt-recovery (write-once backup, read-only mode, never a silent wipe); past-day
  immutability and append-once reviews enforced in the domain layer, not the UI;
  empty-first (no seeded fiction in the real ledger).
- **Durability hardening (PR #10, merged):** `navigator.storage.persist()` requested on
  load; "Saves automatically · on this device" trust signal; home-screen hint against the
  iOS Safari-tab storage silo.
- **Export:** one-tap JSON + Markdown of the full ledger (pure, tested).
- **Deploy:** Vercel project `momentum-os` exists and its latest deployment is READY —
  verified via the connected Vercel account, not just docs. Production domains:
  **momentum-os-seven.vercel.app** (also `momentum-os-bzamora92.vercel.app`). This URL was
  previously recorded nowhere in the repo (ADR-0013 gap) — now closed.
- **CI:** the full gate runs on every PR and on `main` pushes (runs #18–#20 observed
  green); Vercel builds previews per PR and production from `main`.

**CLAIMED (asserted, not independently confirmed):**

- The installed PWA works well on the owner's phone (owner-attested; no device in this
  environment to retest — and note the pilot feedback shows on-device *experience*, as
  opposed to install, was not fine).
- The daily ritual completes in <60s (design target; never measured).
- **The core thesis** — weekly self-confrontation changes behavior — is an explicitly
  labeled *Product hypothesis* with zero evidence either way: the first pilot week was
  voided (see §4). This is the honest headline: **the product works; the product idea is
  still unproven.**

## 4. In progress / half-built

Correction to the audit brief: per the ADR log the optional PR5c onboarding nudge is *not*
the only remainder — the pilot-feedback response and the hardening queue are live work.

| Item | State | What finishing takes |
|---|---|---|
| **PR #11 — Record view** | Complete, gate green, code-reviewer approved, **open awaiting owner merge** | Owner taps merge (~1 min) |
| **Restart the 7-day pilot** | Week of 2026-07-05 voided (perceived data loss + no record view); prerequisites now shipped | Owner: merge #11, redo day-0 setup per `docs/PILOT_GUIDE.md`, pick restart date (§6) |
| **CI/gate hardening PR** | Queued, spec'd in `docs/AUDIT-2026-07.md` §11–12 | ~45-min agent session: `permissions:` block, SHA-pin actions, timeout+concurrency, `packageManager` pin, lint into `check`, + postcss ≥8.5.10 lockfile bump (Dependabot alert #1) |
| **Test-gap closure PR** | Queued | ~60 min: export-buttons test, review-recovery tests, migration edges (preferences → default-fill, decision pinned) |
| **Guard hook + Dependabot config PR** | Queued | ~45 min: PreToolUse dangerous-command hook, `.github/dependabot.yml` |
| **LICENSE PR** | Decided (MIT, owner-delegated) | ~15 min: LICENSE + `package.json` field + ADR |
| **PR5c onboarding nudge** | Optional polish, parked | Only if pilot shows a cue problem |
| **`useMomentumStore` extraction** | Debt (see §5): the mount/load/recovery scaffold now exists **4×** (deck, review, prefs, record) — the audit's own threshold for extraction | ~90 min refactor behind existing tests; post-pilot |

## 5. Top risks & debt (worst first)

1. **The thesis is still unvalidated — and the first pilot attempt failed on trust.** All
   build discipline is worthless if the loop doesn't change behavior; the charter itself
   names this. The week-1 restart must actually happen, with the baseline, or the project
   is an elegant unfalsifiable artifact.
2. **Single-copy durability.** The ledger lives in one browser's localStorage on one
   device. `persist()` (PR #10) reduces eviction risk but is a heuristic hint; a user
   "Clear Website Data", a lost phone, or the iOS Safari-tab silo still loses everything.
   Export is manual discipline. If the record dies mid-pilot, so does user trust — this is
   the product's kill-risk surface, not a corner case.
3. **Feedback-② risk: value perception.** Feedback ① was "it feels like starting from
   scratch — give more value." The Record view answers the literal complaint, but the
   owner also asked for "tracking, more functionalities" — which the charter deliberately
   refuses before pilot evidence. If the restarted pilot still feels thin, the tension
   between scope discipline and owner satisfaction becomes the top product question.
4. **CI/supply-chain hardening not landed.** Known, queued, small: default-scoped
   GITHUB_TOKEN, tag-pinned actions, 1 moderate Dependabot alert (postcss <8.5.10,
   transitive via next, build-time — near-zero practical exposure here). Cheap to fix;
   embarrassing to leave.
5. **Docs drift recurs + 4× client scaffold duplication.** README/BACKLOG went stale
   again within three PRs of the last refresh (fixed in this audit's PR); the
   mount/load/recovery scaffold is now copied in four client components — at the repo's
   own stated extraction threshold.

## 6. Open product questions (owner-only)

- **Pilot restart date** — the single gating decision. Everything else is parked on it.
  (The original start-date question was answered — 2026-07-05 — then voided by feedback ①.)
- **Gaming detector.** The charter *defines* gaming (trivially-true keystones, boilerplate
  trade-offs, priorities marked done that weren't) but pre-registers no way to *notice* it.
  Decide before restart: e.g. a 2-minute export review at week-end against the definition,
  or a standing weekly self-check question. (Tracked as HT-072.)
- **Paper-baseline logistics.** Which ≥2 days, where the paper/Notes sheet lives, and when
  the comparison happens. Without it the pilot is uninterpretable per the charter.
  (Tracked as HT-071.)
- **Post-pilot Phase 2 selection** — which wishlist item (if any) earns an ADR
  (`BACKLOG.md` §4); the one-click capture ledger is the pre-vetted best fit.
- **Cadence question** (`BACKLOG.md` §3): is weekly even the right confrontation cadence,
  vs end-of-day? The cited reflection evidence is end-of-day; weekly is an extrapolation.
- **Production URL/domain.** `momentum-os-seven.vercel.app` is live; keep it, or put a
  custom domain in front before any sharing.

## 7. Human tasks discovered (new — merge into HUMAN_TASKS.md)

> Existing HT-070 (revive-or-park), HT-071 (pilot logistics), HT-072 (gaming detector)
> already cover their ground — nothing added there. New:

- **HT-073 · Scrub personal email from PROJECT_CHARTER.md — decide + act.** The repo is
  **public** and `PROJECT_CHARTER.md:9` contains the owner's personal email in prose (the
  only tracked-file occurrence). Proposal in §9. ~5 min. Priority: high (public exposure).
- **HT-074 · Adopt the recorded production URL.** `momentum-os-seven.vercel.app` verified
  live and now written into the repo docs; confirm the phone's Home-Screen install points
  at this origin (not a preview URL — previews are separate storage silos and would
  restart the ledger). ~5 min. Priority: high (directly caused feedback-①-style symptoms
  if wrong).
- **HT-075 · Merge PR #11, then day-0 pilot restart ritual.** Merge, reinstall/verify the
  home-screen app on the production origin, set the habit anchor + paper baseline, pick
  the restart date (§6). ~20 min. Priority: highest — this is the project's actual next
  milestone.
- **HT-076 · One-tap repo chores.** Confirm Dependabot alert #1 auto-closes after the
  hardening PR lands (agent-side fix; owner just merges). ~2 min. Priority: low.

## 8. Costs & services

| Service | Purpose | Keys/secrets | Est. monthly cost |
|---|---|---|---|
| GitHub (public repo) | Source of truth, CI (Actions free tier) | none in repo | $0 |
| Vercel Hobby (`bzamora92` team) | Preview + production hosting | none in repo (connected via GitHub app) | $0 |
| — no other services — | no analytics, no DB, no APIs, no env vars, no external calls from the app | — | — |

**Total incremental: ~$0/month.** The only real cost is Claude Code usage under the
owner's existing plan. No API keys exist anywhere in the repo (verified).

## 9. Security check

- **Secrets committed:** none (verified: grep sweep + no `.env*` tracked; the only
  "token" hits are untracked `.next/` build artifacts).
- **.gitignore:** adequate — env files, `.next/`, `node_modules`, coverage, `*.pem`.
- **CLAUDE.md:** present, binding, and demonstrably enforced (the ADR trail cites it).
- **⚠️ Personal email exposure — flagged as requested:** `PROJECT_CHARTER.md:9` contains
  `b.zamora.urunuela@…` in a **public** repo. **Proposal: scrub now** — replace with "the
  owner"; the identity adds nothing the charter needs. Two honest caveats: (a) the address
  survives in **git history** regardless (a filter-repo rewrite is destructive and
  conflicts with the repo's append-only ethos — likely not worth it); (b) it is also the
  **commit author email** on merge commits, which is a GitHub account setting
  (`Settings → Emails → Keep my email addresses private`), not a repo file. So: scrub the
  file (cheap, stops casual scraping), flip the GitHub privacy setting if the exposure
  matters to you, and accept history as-is. Owner call — not done in this audit because
  you asked for a proposal.
- **Repo security settings:** Dependabot alerts + secret-scanning push protection enabled
  by owner (verified: alert #1 fired this session). CI hardening gaps queued (§5.4).

## 10. Recommended next 3 work sessions

Framed around **running the pilot** — the charter forbids new scope before pilot evidence.

| # | Session goal | Suggested model | Duration |
|---|---|---|---|
| 1 | **Pilot re-launch.** Owner: merge #11, HT-073/074/075 (scrub email, verify prod-origin install, day-0 ritual, restart date). Agent: land the CI-hardening PR (incl. postcss bump) while the owner does device setup. No product changes. | Sonnet 5 (mechanical, gate-guarded) | ~45–60 min |
| 2 | **Mid-pilot check-in (~day 3–4).** Owner brings the daily friction log; agent records it verbatim (no fixes, no features — friction data IS the signal), lands the test-gap PR + guard-hook/Dependabot PR in the background. | Sonnet 5; escalate to Opus/Fable only if feedback is ambiguous | ~45 min |
| 3 | **Pilot verdict (day 8).** Owner brings export + log + paper baseline. Agent grades strictly against the pre-registered criteria (evidence-auditor + product-critic in the loop), then one decision: iterate the loop / one Phase-2 ADR / kill per charter. This is the session where honesty matters most. | Fable/Opus-class (judgment, adversarial review) | ~60–90 min |

## 11. Health scores (1–5)

- **Clarity: 5** — differentiator, non-goals, and kill criteria are pre-registered,
  written down, and have visibly survived contact with pressure (score cut, banner cut,
  feature requests refused).
- **Code quality: 4.5** — strict TS, pure TDD'd domain with structural invariants, zero
  TODOs; −0.5 for the now-4× client scaffold duplication at its own extraction threshold.
- **Docs: 4** — exceptional breadth, evidence labels, and ADR discipline; recurring
  staleness at the README/BACKLOG edges (fixed again in this PR) keeps it off a 5.
- **Momentum: 4** — 11 PRs in ~2.5 weeks including a same-day root-cause response to
  pilot feedback; held back by the one thing that matters: the pilot itself hasn't
  produced evidence yet.
