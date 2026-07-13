# Decision log (ADRs)

Append-only record of important, non-obvious choices. Each entry: context · decision ·
status · consequences · source. Update this in the same PR that makes the choice.
Format is lightweight on purpose (mobile-reviewable).

---

## ADR-0001 — Stack: Next.js 15.5 + TS strict + Tailwind v4 + Vitest; shadcn-style, no CLI
**Context.** Need the simplest *serious* stack that builds deterministically in a
web/mobile session and matches the preferred stack.
**Decision.** Next.js 15.5 (App Router), TypeScript strict, Tailwind v4
(`@tailwindcss/postcss`, CSS-variable theme), Vitest for unit tests. We use shadcn/ui's
*component model* (hand-placed primitives in `components/ui` using `cva` + `cn`) but do
**not** run the shadcn CLI, to keep the diff small and the build deterministic.
**Status.** Accepted (verified: install + typecheck + 15 tests + build all green).
**Consequences.** No Radix runtime until an interactive primitive needs it. We pinned
Next 15.5 over 16 to avoid churn on a build the owner can't debug locally.
**Source.** Toolchain de-risking in the setup session.

## ADR-0002 — No momentum score (cut the headline feature)
**Context.** The original concept centered a single "momentum score". A 4-lens
adversarial critique (behavioral, product, target-user, feasibility) flagged it as
**fatal/high** on every lens.
**Decision.** Ship **no aggregate score** in the MVP. Replace it with raw, non-aggregated
facts derived from the user's own history (`lib/signals.ts`) — nothing to maximize.
**Status.** Accepted.
**Consequences.** Goodhart/surrogation risk removed (a competitive, analytical user can't
farm a number). The "honesty" positioning becomes structural, not rhetorical. A score may
only return if an *external* validation ever justifies it (see BACKLOG parking lot).
**Source.** Critique panel (unanimous); Goodhart/surrogation is **Verified fact**
(Strathern's phrasing; Choi/Hecht/Tayler on surrogation) — see EVIDENCE_POLICY.

## ADR-0003 — Loop model: one core loop + thin daily input, not six modules
**Context.** The brief proposed six co-equal loops; risk = "6 modules, none good".
**Decision.** MVP implements essentially ONE core loop — the **Weekly Confrontation** —
fed by a **thin daily input**. Training/Energy, Learning, Leverage, Project exist only as
**optional, un-scored ledger signals** the weekly review interrogates, not daily modules.
**Status.** Accepted (all four critics agreed, and pushed it further than the draft).
**Consequences.** The daily ritual stays sub-60s. The four "tracks" must not leak back in
as required daily fields (the critique's main caveat). Full tracks are deferred.
**Source.** Critique panel `loop_reframe_verdict` (4/4 agree).

## ADR-0004 — Differentiator = longitudinal self-confrontation (not tone, not AI)
**Context.** The claimed moat ("quality of questions / honesty of feedback") is the part
the MVP can't deliver without AI; hardcoded heuristics become wallpaper by week one.
**Decision.** The differentiator is **confronting the user with their own un-editable
record** — keystone protection, priority slippage, trade-off naming, compounding neglect,
planned-vs-completed — plus weekly **commitment carry-forward**. Facts, not scolding.
**Status.** Accepted; partially shipped (the self-record strip in slice 1). Carry-forward
arrives with the Weekly Confrontation (PR3).
**Consequences.** This is buildable without AI and is what journals/Todoist/Notion don't
do. Tone leads neutral; the data carries the challenge.
**Source.** Critique panel (product + target-user lenses).

## ADR-0005 — Health/training is tracking-only (no advice)
**Context.** "Energy-aware planning" risked crossing into behavioral-health inference.
**Decision.** Energy is an **optional one-tap self-reported context** only. The system
issues **no** medical/training/nutrition/sleep recommendation and never gates planning on it.
**Status.** Accepted (hard boundary).
**Consequences.** Removes the liability seam and a likely abandonment vector. Wearables/HRV/
load models are out of scope, permanently, unless revisited with proper grounding.
**Source.** Critique panel (feasibility lens).

## ADR-0006 — Local-first; no DB/auth/integrations in MVP; repository seam for later
**Context.** MVP must avoid premature infrastructure but not paint us into a corner.
**Decision.** Mock data now; persistence later via **localStorage behind a small repository
interface**; one-tap **export** (JSON/Markdown) for durability. No backend, auth, sync,
notifications, or third-party integrations in the MVP.
**Status.** Accepted.
**Consequences.** The repository interface is the *only* forward-looking indirection and it
earns its place (export + a future optional sync are drop-ins). localStorage volatility is
mitigated by export (a critique-flagged quit trigger).
**Source.** Brief §12/§14; critique (target-user lens on data loss).

## ADR-0007 — Slice 1 renders read-only from seeded static data
**Context.** First slice must be small, mobile-reviewable, and deterministic to build.
**Decision.** Slice 1 is a **read-only** Daily Command Deck + self-record strip rendered
from `mock-data/history.ts`, with no wall-clock dependency (no `Date.now()`), so the build
is fully static and the signals are reproducible. Interactivity + real "today" + persistence
land in PR2.
**Status.** Accepted (shipped, verified).
**Consequences.** The deck shows a "Seeded demo data" badge for honesty. Lets us prove the
information architecture and the signals engine on day one.
**Source.** Setup session; QUALITY_BAR determinism rule.

## ADR-0008 — Defer Superpowers; bake its disciplines into the repo
**Context.** Asked to evaluate the `obra/superpowers` plugin. It is **not installed** in
this environment, there is no plugin marketplace configured, and `/plugin` is an interactive
command not available to a headless remote agent — so self-installing it here is not possible.
**Decision.** **Defer** Superpowers. Instead, encode the disciplines we actually want
(brainstorm → critique → plan → TDD → review, decision logging, scope control) directly as
`CLAUDE.md` + `.claude/agents` subagents + `.claude/skills`.
**Status.** Accepted; revisit on desktop where plugin install is interactive.
**Consequences.** ~80% of the benefit, zero install/telemetry risk, fully mobile-friendly,
and version-controlled in the repo.
**Source.** Environment inspection in the setup session.

## ADR-0009 — The product thesis is a hypothesis with pre-registered success/kill criteria
**Context.** The "7-day life improvement" claim was true-by-construction (unfalsifiable).
**Decision.** Treat the core thesis as a **Product hypothesis**, with pre-registered,
observable success and kill criteria and a paper/Notes **baseline week** (see
PROJECT_CHARTER). Also recommend running that cheap paper test in parallel.
**Status.** Accepted.
**Consequences.** We can actually tell whether week 2 is worth building, instead of
collecting feelings (the "reflection theater" the product condemns).
**Source.** Critique panel (product + feasibility lenses).

## ADR-0010 — Every opinionated default is an editable, labeled preference
**Context.** Defaults (3-priority cap, leverage prompts, signal windows, question set) are
stances, not science, and an analytical user will (rightly) distrust them if hidden.
**Decision.** Surface opinionated defaults as **editable preferences**, visibly labeled as
preferences. The 3-priority cap is shown in the UI as "a preference, not a law".
**Status.** Accepted; preferences UI lands in PR4.
**Consequences.** This is what makes the "honesty" positioning real rather than asserted.
**Source.** Critique panel (feasibility lens).

## ADR-0011 — Persistence & state model (PR2): empty-first, fail-safe, invisible
**Context.** PR2 makes the deck interactive and persistent (localStorage). The
`product-critic` subagent flagged three thesis-level risks in the naive design.
**Decision.**
- **Empty-first store.** Never write seed/mock data into the real ledger — a
  confrontation instrument seeded with fictional days is a lie (contradicts ADR-0004).
  The real store starts empty; the seeded sample moves to a clearly-labeled,
  **non-persisted** `/preview` route.
- **Fail-safe recovery.** `deserialize` returns a typed `LoadResult`
  (`ok | empty | corrupt`). On corrupt/unparseable data the app enters a **read-only
  recovery state**: it archives the raw blob **write-once** to a backup key, offers
  export, and **never auto-wipes**. Autosave is disabled until a clean load or an
  explicit user "start fresh". `save()` is non-throwing (quota/private-mode safe) and
  surfaces a "not saving" state instead of throwing into React.
- **Past-day immutability invariant.** The repository rejects writes addressed to a date
  earlier than "today". Today is editable; the historical record is structurally
  un-editable — the claim made real, ahead of multi-day navigation.
- **Invisible persistence.** No "saved ✓" toast, no streak of green checks — that is the
  dopamine-dashboard the product rejects (principles 4, 7). The record confronts; it does
  not congratulate.
- **`toISODate(d)` uses LOCAL calendar components** (not UTC `toISOString`) so "today"
  is correct in the user's timezone; tested near midnight and across a DST boundary.
- **Missing `schemaVersion` is treated as corrupt-recover**, not assumed v1.
**Status.** Accepted (PR2).
**Consequences.** PR2 is larger than a single concern; the persistence layer and the
interactive layer are both tested (lib unit tests + jsdom interaction tests added in this
PR — a small, deliberately-flagged test-harness addition). Weekly review, preferences UI,
multi-day navigation, and onboarding remain deferred (PR3+).
**Accepted limitation (Open question):** "today" is read once on mount; a session left
open across midnight keeps writing to the prior day. Acceptable for a single-session daily
ritual in the MVP; revisit when multi-day navigation lands.
**Source.** `product-critic` subagent on the PR2 state model; `code-reviewer` on the diff.

## ADR-0012 — Weekly Confrontation model: separate WeeklyReview, migrate, anchor, optional
**Context.** PR3 builds the carry-forward loop (ADR-0004). The `product-critic` flagged
four structural risks in the naive design.
**Decision.**
- **Separate `WeeklyReview` entity (append-once).** A `WeeklyCommitment { weekOf,
  commitment }` is authored when a week opens; the verdict (`outcome`, `outcomeNote`)
  is a distinct `WeeklyReview { weekOf, outcome, outcomeNote?, reviewedOn }` authored
  when the week is closed. Conflating them put the differentiating feature on a mutable
  row that could be silently re-graded (retroactive self-flattery) — the opposite of the
  product. `closeWeek` **refuses a second review** for a week (immutability made
  structural) and refuses to close a week that hasn't fully elapsed.
- **Schema migration 1→2 (not a naive extension).** `deserialize` migrates a valid v1
  blob to v2 (adds `reviews: []`) so existing PR2 users are NOT dropped into
  corrupt-recovery. A missing/unknown version is still corrupt-recover.
- **Anchor to the oldest *unreviewed elapsed* week**, not `today`'s week. A week becomes
  reviewable once `today ≥ weekOf + 7`. Ritual: Monday morning (close last week, set this
  week). Older un-reviewed weeks simply never get an outcome — honest, not a guilt backlog
  (graceful re-entry, US-4). `today` is re-derived at submit to avoid the midnight edge.
- **The new commitment is OPTIONAL** — keep-the-same / set-new / none, honestly labeled.
  A *mandatory* weekly commitment manufactures pseudo-insight once real ones run out
  (reflection theater — the panel's original objection). PRD US-3 AC2 reworded:
  "at most one, never a list, never required."
- **Grade close is an explicit action, not silent autosave.** The once-only verdict gets
  a deliberate "Close the week" commit; the forward commitment can autosave. (Refines
  ADR-0011's invisible-persistence default for the one irreversible write.)
- **`rootCause` deferred** — `outcomeNote` ("why") already captures the diagnosis; a second
  prose field bloats the ritual. To BACKLOG.
- **Split:** PR3a = `lib/week.ts` + the `WeeklyReview` model + migration + `setCommitment`/
  `closeWeek` (pure, TDD, no UI). PR3b = the `/review` route.
**Status.** Accepted; PR3a in this PR, PR3b next.
**Source.** `product-critic` subagent on the PR3 weekly-review model.

## ADR-0013 — Installable PWA as the designed retrieval cue (PR5a)
**Context.** Adherence is the #1 risk (PROJECT_CHARTER): a tool whose premise is that
intention is unreliable must itself be easy to return to. We have no push and won't fake
it (BACKLOG); the committed substitute is "add to home screen + habit anchor" (ADR-0006).
**Decision.** Make the app an installable PWA: a web manifest (`app/manifest.ts`,
`display: standalone`, dark `theme_color`), an SVG mark (`public/icon.svg`), an iOS
home-screen icon, and `appleWebApp` metadata. Icons are generated with **`next/og`** at
build time (`app/apple-icon.tsx`) so **no binary image assets** are checked in — keeping
the repo text-only and reviewable. A README "Run it on your phone" section documents the
Vercel deploy + add-to-home-screen flow.
**Status.** Accepted (PR5a). The in-app onboarding nudge and the minimum-viable-day /
graceful-re-entry path remain PR5b.
**Consequences.** The home-screen launch becomes the daily cue. No new domain logic, so
the gate is build + lint (no unit tests to add). Local-first and no-tracking posture is
unchanged (SECURITY_AND_PRIVACY).
**Source.** Owner confirmed the app runs well on device; adherence is the binding constraint.

## ADR-0014 — Graceful re-entry is silence + the strip, not a banner (PR5b)
**Context.** US-4 AC2 asks that returning after missed days "opens with diagnosis, never a
guilt/streak-broken message." The obvious build — an inactivity banner counting days-since
— was attacked by the `product-critic`.
**Decision.** **Do not build a re-entry banner.** A top-of-deck day-counter keyed to
inactivity structurally re-imports the streak/loss-aversion and arbitrary-threshold-as-
judgment dynamics the product cut (ADR-0002, principle 4); "there's no streak to rebuild"
makes it worse by naming the streak. The strongest "diagnosis, not judgment" design is
**silence at the top** (the deck opens to today) **plus the existing self-record strip**
below, which already states honest, proportional facts the user trusts. The absence of any
streak/guilt UI is the feature.
- **Ship instead:** `isMeaningfulEntry(entry)` (pure) so a blank, unpersisted "today" entry
  no longer skews the strip's facts; and a minimum-viable-day affordance near the keystone
  ("Minimum: a keystone and the end-of-day check. That's a real entry.") serving US-4 AC1.
- **Declined:** `daysSinceLastEntry` — its only consumer was the banner; adding unused code
  violates "every feature earns its place."
**Status.** Accepted (PR5b).
**Consequences.** Re-entry needs no new UI; the strip does the work. Tone risk avoided.
A future inactivity cue, if ever justified, must clear the same bar this banner failed.
**Source.** `product-critic` subagent on the PR5b re-entry design.

## ADR-0015 — Preferences UI: editable labeled defaults (PR4, closes US-6)
**Context.** ADR-0010 committed that every opinionated default is an editable, labeled
preference. PR4 implements the UI.
**Decision.** A `/settings` page edits `Preferences` via a pure `setPreferences` + invisible
autosave (consistent with ADR-0011): priority cap (clamped 1–5), week start (mon/sun), and
which leverage prompts appear. The deck's leverage select now reads
`preferences.leveragePrompts` (the preference has teeth), keeping the current entry's kind
selectable even if later toggled off so a saved value is never orphaned. Each control is
labeled as a stance, not science.
- **Edge — week start is future-only.** Commitments/reviews store an explicit `weekOf`;
  changing `weekStartsOn` shifts how *future* weeks are computed and does not rewrite past
  records. Surfaced in the settings copy.
- **Edge — lowering the cap is non-destructive.** It blocks *adding* beyond the new cap but
  never deletes existing priorities (no surprise data loss).
**Status.** Accepted (PR4). With this, the MVP's user stories US-1…US-6 are covered.
**Consequences.** The "honesty" positioning is now real, not asserted — the analyst can see
and change the stances. Onboarding nudge (in-app) remains optional polish (PR5c).
**Source.** Implements ADR-0010; owner directive to finish the MVP.

## ADR-0016 — Post-MVP audit: docs are versioned truth; SPEC_BRIEF goes historical
**Context.** A read-only optimization audit (Fable 5, 3 independent reviewers + verified
external research — `docs/AUDIT-2026-07.md`) found the code and gate healthy but the docs
materially stale: README/BACKLOG/DATA_MODEL/ARCHITECTURE described the pre-PR2 world, and
`docs/SPEC_BRIEF.md` still claimed to be the single source of truth while contradicting
shipped entities (no `WeeklyReview`, a `rootCause` step that was deferred).
**Decision.**
- **Canon order:** code > root docs (`PRD`, `DATA_MODEL`, `ARCHITECTURE`) + `DECISIONS` >
  `docs/SPEC_BRIEF.md`, which is now explicitly **historical** (banner added) — kept
  intact as the founding record other docs cite as "brief §N".
- **Docs-sync rule** added to `CLAUDE.md` §10: behavior/entity/scope PRs must update the
  affected docs and `docs/PROJECT_EXPORT.md` (the new live status snapshot) in the same PR.
- **Security-sensitive-paths rule** added to `QUALITY_BAR.md`: diffs touching
  `.claude/hooks/`, `.claude/settings.json`, or `.github/workflows/` get line-by-line review.
- The audit's code-level findings (CI `permissions:` block, SHA-pinned actions,
  `packageManager` pin, lint folded into `check`, test gaps in export/recovery/migration
  edges, LICENSE decision) are **queued as small PRs** in `docs/AUDIT-2026-07.md` §11–12 —
  deliberately NOT bundled into this docs-only refresh.
**Status.** Accepted.
**Consequences.** A new session can trust the docs again; drift is now a named review
failure rather than an accident. The pilot remains the gate for all feature work.
**Source.** Fable 5 optimization audit, 2026-07-12.

## ADR-0017 — Durable, trustworthy persistence (pilot-feedback response, part 1 of 2)
**Context.** First pilot feedback (owner, PROJECT_EXPORT ①): "The things I saved the day
before are not being saved… each day it's like starting from scratch." A four-way
diagnosis (bug-hunt + cited iOS/PWA research + differentiator-gap audit + product-critic)
found **no data-loss bug** in a stable single browser context — saves fire synchronously on
every edit and reload returns the prior entries. The real causes are: (1) autosave is
**invisible** — no save button and no confirmation, so the owner can't tell it worked;
(2) the ledger is **undefended against browser eviction** — `localStorage` is best-effort
storage that Safari 17+ can evict under storage pressure/quota (WebKit blog 14403), and the
app never requested persistent mode; (3) on iOS the same URL opened in a **Safari tab uses a
separate storage silo** from the installed home-screen app, so opening a bookmark instead of
the icon shows an empty store (high-likelihood perceived cause; reasoned inference from
consistent developer reports). The deeper gap — no in-app view of one's own record — is
addressed separately (see ADR draft in part 2 / the Record view PR).
**Decision.**
- **Request persistent storage** on load: a root-mounted `PersistStorage` client component
  calls `navigator.storage.persist()` via a feature-detected, non-throwing `lib/storage.ts`
  helper. Best-effort and idempotent; absent on iOS < 17 where it no-ops. An installed
  web app is a favorable grant heuristic. This is a durability *hint*, not a guarantee — the
  durable escape hatch remains user-initiated export.
- **Surface a quiet trust signal** on the deck and weekly review: "Saves automatically · on
  this device" (replacing an empty state), keeping the existing "Not saving — storage
  unavailable" warning when a write fails. Copy describes behavior; it never claims a save
  that didn't happen.
- **Nudge home-screen use** with a one-line, non-nagging `HomeScreenHint` shown only when
  not running standalone, to counter the Safari-tab-vs-icon silo confusion.
**Status.** Accepted (this PR). No new entity, no score, nothing leaves the device.
**Consequences.** The single on-device copy is now defended where the browser allows it, and
the owner can see that the app saves. `persist()` does not merge iOS storage silos and does
not survive a user "Clear Website Data", so export remains the true backup — reinforced in
the footer copy. Reintroducing cloud sync/accounts for durability would still require its own
ADR with new evidence.
**Source.** Pilot feedback ① (owner, 2026-07-05); diagnosis workflow (this session);
WebKit "Updates to Storage Policy" (blog 14403, 2023-09-18); MDN `StorageManager.persist`.

## ADR-0018 — In-app Record view (pilot-feedback response, part 2 of 2)
**Context.** The differentiator (ADR-0004) is "longitudinal self-confrontation — showing the
user their own un-editable record." The differentiator-gap audit (this session) found it
**only half-shipped**: the app surfaced *derived facts* (the self-record strip) and an
*export file*, but had **no in-app view of the user's own past entries verbatim**. The one
full read-only day renderer (`DailyDeck`) existed solely on `/preview`, over **fictional**
sample data badged "not your data." Meanwhile the append-once weekly verdicts
(`state.reviews`) were **write-only** — recorded, then never shown back in the UI. This is
the core reason the owner felt each day was "starting from scratch": there was literally
nowhere to look at what they had done.
**Decision.** Add a read-only `/record` route ("Your record") that renders the owner's own
**real** history, newest-first:
- **Past days verbatim** — every *meaningful* entry strictly before today, each rendered by
  the existing `DailyDeck` (reused unchanged) under a date heading. Today is excluded: it is
  still editable on the deck and only becomes part of the record once it elapses (keeps the
  "un-editable record" invariant crisp; immutability is already enforced structurally by
  `updateEntry`).
- **Weekly verdicts** — the previously invisible `reviews` shown read-only (week · committed ·
  kept/partial/missed · why), so the once-only grade can be confronted, not just filed.
- **Empty-first** (ADR-0011): the real ledger starts empty and points to `/preview` for
  "what it becomes"; no fiction is seeded. Fails safe into the same read-only recovery branch
  as the deck.
- Reached via a new "Record" link in the deck header.
**Status.** Accepted (this PR). No new entity, **no score, no charts, no streaks** — the
non-goals hold; this is readback, not analytics.
**Consequences.** The differentiator is now actually delivered in-app, not demoed with fake
data, and the weekly verdict is no longer write-only. Long histories render as a tall scroll
(acceptable for MVP); a compact one-line-per-day summary or pagination is a *follow-up, not
built now*. A future edit that added per-day completion % or streaks here would re-import the
score that ADR-0002 cut — explicitly out of bounds.
**Source.** Pilot feedback ① (owner, 2026-07-05); differentiator-gap audit (this session);
ADR-0004 (differentiator), ADR-0011 (empty-first / immutability), ADR-0002 (no score).

## ADR-0019 — Load-validation semantics: entries are sacred, preferences are disposable
**Context.** The audit (§10) found the migration edges unpinned: a stored blob with a
**future** `schemaVersion`, a structurally invalid **entry**, or field-invalid
**preferences** had no decided behavior — a refactor could silently change what loads.
The owner delegated the preferences question (PROJECT_EXPORT decision ⑤) with "the best
option you think of."
**Decision.** Validation severity is **asymmetric by data class**:
- **Entries (and unknown/future schema versions) → corrupt-recover.** The ledger is the
  product; a structurally invalid entry (non-object, non-string `date`/`keystone`/
  `notDoing`, non-array `priorities`) means the record is untrustworthy. The app never
  silently drops or "repairs" entries — it archives the raw blob write-once and goes
  read-only (ADR-0011), preserving everything for export. A future `schemaVersion` is
  treated the same: data written by a newer build is not guessed at.
- **Preferences → default-fill, load `ok`.** Preferences are labeled, editable stances
  (ADR-0010) — disposable by definition. `normalizePreferences` keeps each valid field
  and replaces each invalid one with its default (cap outside 1–5 or non-integer → 3;
  unknown week start → monday; non-array prompts → all, unknown kinds dropped, canonical
  order kept; an EMPTY prompts array is a valid user choice). A cosmetic default must
  never hold the sacred entries hostage in recovery mode.
- Normalization runs on both the v2 load path and the v1→v2 migration.
**Status.** Accepted (test-gap PR). Pinned by tests: future-version, entry-shape, and
preference-field cases in `lib/repository.test.ts`; the recovery escape hatch
(`export-buttons`, byte-exact) and the `/review` recovery twin now have their own tests.
**Consequences.** Refactors of the persistence layer are now guarded by pinned semantics
(the audit's precondition for touching persistence/recovery). Deep per-field validation of
optional entry fields (leverage kinds, energy range) is deliberately NOT done — the UI
tolerates them and rejecting would corrupt-recover over data the user can still read.
**Source.** Owner delegation (decision ⑤, 2026-07-12); audit §10; `product-critic` framing
of the ledger-vs-stances distinction (ADR-0017/0018 context).

## ADR-0020 — Operating-model: Dependabot adopted; PreToolUse guard hook declined
**Context.** Audit §6/§9 proposed two operating-model backstops: a `.github/dependabot.yml`
dependency/CVE watch, and a PreToolUse Bash guard hook that blocks dangerous commands
(`rm -rf /`, `curl|bash`, force-push/`reset --hard` on `main`).
**Decision.**
- **Adopt Dependabot** (`.github/dependabot.yml`, npm + github-actions, weekly, PR-limit 5).
  Advisory PRs only — each must pass the existing CI gate; **nothing auto-merges**. High
  value, zero friction, native tooling.
- **Decline the guard hook (owner decision, 2026-07-13).** A working guard was built and
  reviewed (command-position matching, fail-open, a 19-case self-test) — but declined on the
  product's own "every feature earns its place" rule. Marginal safety is low for a **solo
  owner who reviews every command**, and the cost is real: a security-sensitive auto-executed
  file to maintain, plus false-positive friction (a coarse text guard also refuses commands
  that merely *quote* a dangerous pattern — e.g. a commit message documenting the guard). The
  determinism-over-discipline argument (audit §6) is noted; it did not clear the benefit>cost
  bar here. Revisit only if a non-solo workflow or an actual near-miss ever changes the math.
**Status.** Accepted. Dependabot is trivially reversible (delete the yml).
**Consequences.** `.github/` gains an auto-executed surface (Dependabot config) — reviewed
per the QUALITY_BAR security-sensitive-paths rule (ADR-0016). The `.claude/` operating model
stays as-is: one SessionStart hook, model discipline for command safety (`CLAUDE.md`).
**Source.** Audit §6 (hooks), §9 (automation map); owner decision to decline the guard on
scope-discipline grounds; QUALITY_BAR security-sensitive-paths rule.
