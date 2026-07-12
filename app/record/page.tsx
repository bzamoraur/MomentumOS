import Link from "next/link";
import { RecordLedger } from "@/components/record/record-ledger";

export default function RecordPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col gap-6 px-4 py-8 sm:max-w-lg">
      <header className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Momentum OS
          </span>
          <Link
            href="/"
            className="text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground"
          >
            Back to today
          </Link>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight">Your record</h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Every day you&apos;ve logged, exactly as you wrote it — un-editable,
          newest first. No score, nothing to optimize. This is the record you
          confront.
        </p>
      </header>

      <RecordLedger />

      <footer className="mt-2 border-t border-border pt-4 text-xs leading-relaxed text-muted-foreground">
        The past can&apos;t be edited here — that&apos;s the point. Today stays on
        the deck until it becomes part of the record. Export any time to keep a
        durable copy.
      </footer>
    </main>
  );
}
