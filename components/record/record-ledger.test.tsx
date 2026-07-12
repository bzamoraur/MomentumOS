// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { RecordLedger } from "./record-ledger";
import {
  STORAGE_KEY,
  BACKUP_KEY,
  emptyState,
  serialize,
  type MomentumState,
} from "@/lib/repository";
import { toISODate, addDays } from "@/lib/date";

beforeEach(() => {
  window.localStorage.clear();
});

function seed(state: MomentumState) {
  window.localStorage.setItem(STORAGE_KEY, serialize(state));
}

describe("RecordLedger", () => {
  it("is empty-first: shows the empty state, no day cards", async () => {
    render(<RecordLedger />);
    expect(await screen.findByText(/Your record is empty/i)).toBeInTheDocument();
  });

  it("renders past meaningful days verbatim, newest first, excluding today", async () => {
    const today = toISODate(new Date());
    const s = emptyState();
    s.entries[addDays(today, -1)] = {
      date: addDays(today, -1),
      keystone: "Yesterday keystone",
      notDoing: "",
      priorities: [],
    };
    s.entries[addDays(today, -2)] = {
      date: addDays(today, -2),
      keystone: "Two days ago keystone",
      notDoing: "",
      priorities: [],
    };
    // today's still-editable entry must NOT appear in the immutable record
    s.entries[today] = {
      date: today,
      keystone: "Today in progress",
      notDoing: "",
      priorities: [],
    };
    seed(s);

    render(<RecordLedger />);
    expect(await screen.findByText("Yesterday keystone")).toBeInTheDocument();
    expect(screen.getByText("Two days ago keystone")).toBeInTheDocument();
    expect(screen.queryByText("Today in progress")).toBeNull();
  });

  it("omits blank (non-meaningful) past entries", async () => {
    const today = toISODate(new Date());
    const s = emptyState();
    s.entries[addDays(today, -1)] = {
      date: addDays(today, -1),
      keystone: "",
      notDoing: "",
      priorities: [],
    };
    seed(s);

    render(<RecordLedger />);
    expect(await screen.findByText(/Your record is empty/i)).toBeInTheDocument();
  });

  it("is read-only: renders no editable inputs", async () => {
    const today = toISODate(new Date());
    const s = emptyState();
    s.entries[addDays(today, -1)] = {
      date: addDays(today, -1),
      keystone: "K",
      notDoing: "trade",
      priorities: [{ id: "p1", title: "P", done: true }],
    };
    seed(s);

    render(<RecordLedger />);
    await screen.findByText("K");
    // verbatim readback of this surface, not just the keystone
    expect(screen.getByText("trade")).toBeInTheDocument();
    expect(screen.getByText("P")).toBeInTheDocument();
    expect(screen.queryByRole("textbox")).toBeNull();
  });

  it("orders weekly verdicts newest first and falls back when no commitment was set", async () => {
    const today = toISODate(new Date());
    const older = addDays(today, -21);
    const newer = addDays(today, -14);
    const s = emptyState();
    // only the OLDER week has a commitment; the newer one exercises the fallback
    s.commitments = [{ weekOf: older, commitment: "Old commitment" }];
    s.reviews = [
      { weekOf: older, outcome: "kept", reviewedOn: addDays(today, -14) },
      { weekOf: newer, outcome: "missed", reviewedOn: addDays(today, -7) },
    ];
    seed(s);

    render(<RecordLedger />);
    await screen.findByText("Old commitment");
    expect(
      screen.getByText(/No commitment was set that week/),
    ).toBeInTheDocument();

    // newest verdict (missed) renders before the older one (kept)
    const missed = screen.getByText("missed");
    const kept = screen.getByText("kept");
    expect(
      missed.compareDocumentPosition(kept) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("surfaces past weekly verdicts with the commitment and the why", async () => {
    const today = toISODate(new Date());
    const wk = addDays(today, -14);
    const s = emptyState();
    s.commitments = [{ weekOf: wk, commitment: "Ship the deck" }];
    s.reviews = [
      { weekOf: wk, outcome: "partial", outcomeNote: "shipped late", reviewedOn: today },
    ];
    seed(s);

    render(<RecordLedger />);
    expect(await screen.findByText("Ship the deck")).toBeInTheDocument();
    expect(screen.getByText(/shipped late/)).toBeInTheDocument();
    expect(screen.getByText("partial")).toBeInTheDocument();
  });

  it("fails safe into read-only recovery on corrupt data, backing it up write-once", async () => {
    window.localStorage.setItem(STORAGE_KEY, "{corrupt-not-json");
    render(<RecordLedger />);

    expect(await screen.findByText("Recovery mode")).toBeInTheDocument();
    // the corrupt source blob is left intact (no silent wipe / overwrite)
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe("{corrupt-not-json");
    expect(window.localStorage.getItem(BACKUP_KEY)).toBe("{corrupt-not-json");
  });
});
