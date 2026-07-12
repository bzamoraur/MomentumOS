"use client";

import * as React from "react";
import Link from "next/link";
import { toISODate, formatLongDate } from "@/lib/date";
import {
  createLocalStorageRepository,
  emptyState,
  entriesAscending,
  type MomentumState,
  type LoadResult,
  type MomentumRepository,
} from "@/lib/repository";
import { isMeaningfulEntry } from "@/lib/signals";
import { findCommitment } from "@/lib/week";
import type { WeeklyReview } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DailyDeck } from "@/components/deck/daily-deck";
import { ExportButtons } from "@/components/deck/export-buttons";

const OUTCOME_VARIANT: Record<
  WeeklyReview["outcome"],
  "success" | "warning" | "danger"
> = {
  kept: "success",
  partial: "warning",
  missed: "danger",
};

/**
 * The Record — a READ-ONLY, in-app view of your own un-editable past days and
 * weekly verdicts, most-recent first. This is the confrontation surface the
 * differentiator promises (ADR-0004 / ADR-0018): not a score and not a chart —
 * the literal entries you wrote, shown back to you, plus the once-only weekly
 * verdicts that were otherwise write-only. Empty-first (the `/preview` sample
 * shows what it becomes); fails safe into read-only recovery like the deck.
 */
export function RecordLedger() {
  const [mounted, setMounted] = React.useState(false);
  const [today, setToday] = React.useState("");
  const [state, setState] = React.useState<MomentumState>(() => emptyState());
  const [loadStatus, setLoadStatus] =
    React.useState<LoadResult["status"]>("empty");
  const repoRef = React.useRef<MomentumRepository | null>(null);
  const corruptRawRef = React.useRef("");

  React.useEffect(() => {
    const repo = createLocalStorageRepository(window.localStorage);
    repoRef.current = repo;
    setToday(toISODate(new Date()));
    const res = repo.load();
    setLoadStatus(res.status);
    if (res.status === "corrupt") corruptRawRef.current = res.raw;
    setState(res.state);
    setMounted(true);
  }, []);

  if (!mounted) return <LedgerSkeleton />;

  if (loadStatus === "corrupt") {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-danger">Recovery mode</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 text-sm">
          <p className="leading-relaxed text-muted-foreground">
            Your saved data couldn&apos;t be read, so your record is read-only to
            avoid overwriting it. Export the backup before starting fresh.
          </p>
          <ExportButtons rawOverride={corruptRawRef.current} />
        </CardContent>
      </Card>
    );
  }

  // The record is the IMMUTABLE past: meaningful entries strictly before today,
  // newest first. Today stays editable on the deck, so it isn't recorded yet.
  const past = entriesAscending(state)
    .filter((e) => e.date < today && isMeaningfulEntry(e))
    .reverse();
  const reviews = [...state.reviews].sort((a, b) =>
    a.weekOf < b.weekOf ? 1 : a.weekOf > b.weekOf ? -1 : 0,
  );

  if (past.length === 0 && reviews.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-muted-foreground">
            Your record is empty
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 text-sm leading-relaxed text-muted-foreground">
          <p>
            Nothing to confront yet. Log a day on{" "}
            <Link
              href="/"
              className="underline underline-offset-4 hover:text-foreground"
            >
              Today
            </Link>{" "}
            — tomorrow it lands here, un-editable, exactly as you wrote it.
          </p>
          <p>
            Want to see what it becomes?{" "}
            <Link
              href="/preview"
              className="underline underline-offset-4 hover:text-foreground"
            >
              View a sample week
            </Link>
            .
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {reviews.length > 0 ? (
        <section className="flex flex-col gap-3">
          <h2 className="px-1 text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
            Weekly verdicts
          </h2>
          {reviews.map((r) => {
            const committed = findCommitment(
              state.commitments,
              r.weekOf,
            )?.commitment;
            return (
              <Card key={r.weekOf}>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between gap-3">
                    <span className="text-sm text-muted-foreground">
                      Week of {formatLongDate(r.weekOf)}
                    </span>
                    <Badge
                      variant={OUTCOME_VARIANT[r.outcome]}
                      className="capitalize"
                    >
                      {r.outcome}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-2 text-sm">
                  {committed ? (
                    <p>
                      <span className="text-muted-foreground">Committed: </span>
                      {committed}
                    </p>
                  ) : (
                    <p className="text-muted-foreground">
                      No commitment was set that week.
                    </p>
                  )}
                  {r.outcomeNote ? (
                    <p>
                      <span className="text-muted-foreground">Why: </span>
                      {r.outcomeNote}
                    </p>
                  ) : null}
                </CardContent>
              </Card>
            );
          })}
        </section>
      ) : null}

      {past.length > 0 ? (
        <section className="flex flex-col gap-4">
          <h2 className="px-1 text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
            Past days · newest first
          </h2>
          {past.map((e) => (
            <div key={e.date} className="flex flex-col gap-2">
              <h3 className="px-1 text-sm font-medium">{formatLongDate(e.date)}</h3>
              <DailyDeck entry={e} />
            </div>
          ))}
        </section>
      ) : null}

      <div className="flex items-center justify-between gap-3 border-t border-border pt-4">
        <ExportButtons state={state} />
        <span className="text-xs text-muted-foreground">
          Read-only · can&apos;t be edited
        </span>
      </div>
    </div>
  );
}

function LedgerSkeleton() {
  return (
    <div className="flex animate-pulse flex-col gap-4" aria-hidden>
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-40 rounded-xl border border-border bg-card" />
      ))}
    </div>
  );
}
