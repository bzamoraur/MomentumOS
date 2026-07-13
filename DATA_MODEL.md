# Data Model

Purpose: document the domain types in `lib/types.ts` field-by-field, explain why derived signals are never stored, and state the persistence stance — so docs and code stay in lockstep.

> The code is the source of truth. This file mirrors `lib/types.ts` and `lib/signals.ts`. If they disagree, the code wins and this file is the bug.

## Scalars

- `ISODate` — `type ISODate = string` (`'YYYY-MM-DD'`). Why: a calendar day is the unit of a daily entry and the join key for week boundaries; a plain string keeps mock data, export, and future storage trivially serializable.
- `LeverageKind` — union `'irreversible_decision' | 'senior_time_on_junior_work' | 'reusable_ip'`. Why: the three rotating consultant-leverage prompts (Reasoned inference: this is the field that justifies the senior-IC persona). `LEVERAGE_LABELS` (a `Record<LeverageKind, string>`) holds the human-readable UI copy beside the type so labels can't drift from the enum.

## Entity: `Priority`

One planned item under a day. 0..`maxPriorities` per `DailyEntry` (default cap 3).

| Field | Type | Meaning / why it exists |
|---|---|---|
| `id` | `string` | Stable identity for React keys and for matching across edits. |
| `title` | `string` | What the item is. Signals match priorities by normalized title (trim + lowercase), so title doubles as the slippage key. |
| `done` | `boolean` | Set at end of day. Feeds `plannedVsCompleted` and gates slippage. |
| `carriedFromDate?` | `ISODate` | Present only when this priority rolled over from a previous day. Why: it is the explicit slippage marker — a thing you keep re-planning and not doing. |

## Entity: `DailyEntry`

The frictionless daily input. One per day; the array of these is the objective trace the weekly review interrogates.

| Field | Type | Meaning / why it exists |
|---|---|---|
| `date` | `ISODate` | The day this entry is for. Primary key. |
| `keystone` | `string` | The ONE thing that defines the day. Why: single-keystone focus is the core constraint (Verified fact: task-switching carries a measurable cost — Rubinstein, Meyer & Evans 2001). |
| `keystoneProtected?` | `boolean` | End-of-day binary. `undefined` = not answered yet (e.g. today). Why: the cheapest honest measure of whether intent survived the day; `undefined` is distinct from `false` so "unanswered" is never miscounted as "failed". |
| `notDoing` | `string` | The explicit trade-off — what you are deliberately NOT doing, and why. Why: implementation-intention / if-then framing has real support (Verified fact: Gollwitzer & Sheeran 2006, d≈0.65). |
| `priorities` | `Priority[]` | 0..`maxPriorities` plain priorities. No tags, no score. Why: a forcing function for fewer commitments. |
| `leverage?` | `{ kind: LeverageKind; note?: string }` | Optional consultant-leverage capture. Why: makes scarce senior judgment visible without adding a required field. |
| `compoundingAction?` | `string` | Single optional free-text: one learning/project/writing action. Why: the deliberately collapsed stand-in for four separate "tracks" we cut. |
| `energy?` | `1 \| 2 \| 3 \| 4 \| 5` | Optional one-tap context ONLY. Why: lets the user interpret their own day. HARD BOUNDARY: never a gate, never input to any recommendation. Tracking, never advice. |
| `note?` | `string` | Optional one-line free note. Escape hatch for context the schema doesn't model. |

## Entity: `WeeklyCommitment`

The forward half of the carry-forward loop. Authored when a week opens; **at most one
per week, never required** (a mandatory weekly commitment manufactures reflection
theater — ADR-0012).

| Field | Type | Meaning / why it exists |
|---|---|---|
| `weekOf` | `ISODate` | Week start date. Anchors the commitment to a week and to the daily trace that grades it. |
| `commitment` | `string` | The ONE behavioral change committed for the week. Why: at most one keeps the loop falsifiable. |

## Entity: `WeeklyReview`

The **append-once verdict** on a completed week — kept as a *separate* entity from
`WeeklyCommitment` so a past grade can never be silently re-edited (retroactive
self-flattery). `closeWeek` refuses a second review for a week and refuses to grade a
week that hasn't fully elapsed (ADR-0012; `lib/repository.ts`).

| Field | Type | Meaning / why it exists |
|---|---|---|
| `weekOf` | `ISODate` | The week being graded. |
| `outcome` | `'kept' \| 'missed' \| 'partial'` | The verdict — self-reported; the signals are the independent check and never substantiate it. |
| `outcomeNote?` | `string` | The "why" behind the grade. The diagnosis is the point; the grade alone is reflection theater. |
| `reviewedOn` | `ISODate` | When the review was recorded. |

> A separate `rootCause` field was deliberately deferred — `outcomeNote` carries the
> diagnosis (BACKLOG §2).

## Entity: `Preferences`

Every opinionated default, surfaced as an editable preference (visible = honest).

| Field | Type | Meaning / why it exists |
|---|---|---|
| `maxPriorities` | `number` | Default 3, editable. The priority cap is a labeled preference, not a law. |
| `weekStartsOn` | `'monday' \| 'sunday'` | Defines week boundaries for `weekOf` and windowed signals. |
| `leveragePrompts` | `LeverageKind[]` | Which leverage prompts rotate in the daily capture, and in what order. |

## Why there is no `Score` entity

There is deliberately no `Score` type, and there never will be.

A single self-derived scalar handed to a competitive, analytical user is a Goodhart / surrogation trap: the user optimizes the number instead of the behavior, and the number quietly becomes the goal it was meant to measure. (Verified fact: Goodhart's law / surrogation is well-supported — the popular phrasing is Strathern 1997; surrogation studied by Choi, Hecht & Tayler. Note: not Goodhart's literal 1975 wording.) The composite "momentum score" was cut after a 4-lens critique for exactly this reason. The product confronts the user with raw, non-aggregated facts from their own history — facts that have nothing to maximize — instead of a vanity metric. See `DECISIONS.md` (ADR-0002) and the design note atop `lib/types.ts`.

## Signals are derived, never stored

All confrontation facts are computed on read by `lib/signals.ts`. Nothing below is a persisted field. Every function is pure, deterministic, and total (handles an empty array and missing fields), takes `DailyEntry[]` sorted ascending by date, and returns a plain fact — never a judgment, never an aggregate score.

- `lastN<T>(items, n) -> T[]` — the most-recent window helper. Internal building block.
- `isMeaningfulEntry(entry) -> boolean` — whether a day carries a real decision; keeps the deck's blank, unpersisted "today" (and stray toggles) out of the record (ADR-0014). The strip filters through it.
- `keystoneProtection(entries, windowDays=7) -> { protected, answered, window }` — how often the keystone was protected, separating answered days from window size so unanswered ≠ failed.
- `topPrioritySlip(entries) -> { title, days } | null` — the priority undone for the longest unbroken run; `null` unless a slip reached ≥2 consecutive days. Matches by normalized title.
- `tradeOffNamingRate(entries, windowDays=7) -> { named, total }` — how often you actually named what you were NOT doing.
- `compoundingNeglectDays(entries) -> number` — consecutive most-recent days with no compounding action; `0` means the latest day has one. No threshold, no judgment.
- `plannedVsCompleted(entries, windowDays=7) -> { planned, completed, window }` — raw counts over the window. NOT a ratio, NOT a score; the reader interprets.

Why derive instead of store: stored aggregates rot when source entries change, and a stored number is one rename away from becoming a `Score`. Pure functions over the trace stay correct by construction and remain the unit-test surface (TDD).

## Persistence stance (shipped)

- **Store:** `localStorage` behind the `MomentumRepository` interface (`lib/repository.ts`),
  under key `momentum-os:v1`. **Empty-first** — no seed data ever enters the real ledger
  (ADR-0011); the fictional history in `/mock-data` feeds only the non-persisted `/preview`.
- **Fail-safe:** `deserialize` returns a typed `LoadResult` (`ok | empty | corrupt`); corrupt
  data triggers a read-only recovery state with a **write-once backup** (`momentum-os:v1:corrupt-backup`)
  and never a silent wipe. `save()` is non-throwing (quota/private-mode → "Not saving" badge).
- **Schema versioning (shipped):** `SCHEMA_VERSION = 2`. Valid v1 blobs are **migrated
  forward** (adds `reviews: []`) instead of being dropped into recovery; missing, unknown,
  and **future** versions all fail safe to corrupt-recover (ADR-0012, ADR-0019).
- **Load validation is asymmetric by data class (ADR-0019):** a structurally invalid
  **entry** (non-object; non-string `date`/`keystone`/`notDoing`; non-array `priorities`)
  → corrupt-recover, never a silent drop or repair — the ledger is sacred. Field-invalid
  **preferences** → `normalizePreferences` default-fills only the bad fields and the load
  stays `ok` — the labeled stances are disposable and must never hold the entries hostage.
- **Immutability invariants:** `updateEntry` rejects writes to past days; `closeWeek`
  rejects second reviews and unfinished weeks — the "un-editable record" is structural.
- **Durability:** one-tap export (JSON + Markdown, `lib/export.ts`), user-initiated. The
  ledger must survive a cleared cache — losing the record is the catastrophic quit trigger.
- **Future:** a sync/backend implementation would drop in behind the same repository
  interface. Deferred (BACKLOG §2).

## Data sensitivity

All mock data is fictional and non-sensitive. No health, financial, client, employer, or confidential data lives in the repo, the mock data, or any entity above. Local-first: nothing leaves the device. The `energy` field is self-reported context, not a health record, and the system issues no medical, training, nutrition, or sleep advice. See `SECURITY_AND_PRIVACY.md`.
