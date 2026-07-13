import { describe, it, expect } from "vitest";
import type { DailyEntry } from "./types";
import {
  SCHEMA_VERSION,
  DEFAULT_PREFERENCES,
  emptyState,
  serialize,
  deserialize,
  normalizePreferences,
  updateEntry,
  entriesAscending,
  setCommitment,
  closeWeek,
  setPreferences,
  createInMemoryRepository,
  createLocalStorageRepository,
  type MomentumState,
  type WebStorage,
} from "./repository";

function entry(date: string, over: Partial<DailyEntry> = {}): DailyEntry {
  return { date, keystone: "K", notDoing: "", priorities: [], ...over };
}

/** A fake Storage; optionally throws on write to simulate quota/private-mode. */
function fakeStorage(opts: { throwOnSet?: boolean } = {}): WebStorage & {
  map: Map<string, string>;
} {
  const map = new Map<string, string>();
  return {
    map,
    getItem: (k) => (map.has(k) ? map.get(k)! : null),
    setItem: (k, v) => {
      if (opts.throwOnSet) throw new Error("QuotaExceededError");
      map.set(k, v);
    },
  };
}

describe("serialize / deserialize", () => {
  it("round-trips a valid state as ok", () => {
    const s = emptyState();
    s.entries["2026-06-26"] = entry("2026-06-26", { keystone: "Ship" });
    const result = deserialize(serialize(s));
    expect(result.status).toBe("ok");
    expect(result.state.entries["2026-06-26"].keystone).toBe("Ship");
  });

  it("treats null/blank as empty (not corrupt)", () => {
    expect(deserialize(null).status).toBe("empty");
    expect(deserialize("   ").status).toBe("empty");
  });

  it("treats unparseable data as corrupt and preserves the raw blob", () => {
    const r = deserialize("{not json");
    expect(r.status).toBe("corrupt");
    if (r.status === "corrupt") expect(r.raw).toBe("{not json");
  });

  it("treats a MISSING schemaVersion as corrupt-recover, not as current", () => {
    const r = deserialize(JSON.stringify({ entries: {}, commitments: [], preferences: {} }));
    expect(r.status).toBe("corrupt");
  });

  it("treats an older schemaVersion as corrupt-recover", () => {
    const r = deserialize(
      JSON.stringify({ schemaVersion: 0, entries: {}, commitments: [], preferences: {} }),
    );
    expect(r.status).toBe("corrupt");
  });

  it("treats a FUTURE schemaVersion as corrupt-recover, preserving the raw blob", () => {
    const future = JSON.stringify({
      schemaVersion: SCHEMA_VERSION + 1,
      entries: {},
      commitments: [],
      reviews: [],
      preferences: DEFAULT_PREFERENCES,
    });
    const r = deserialize(future);
    expect(r.status).toBe("corrupt");
    if (r.status === "corrupt") expect(r.raw).toBe(future);
  });
});

describe("entry-shape validation (ADR-0019: the ledger is sacred)", () => {
  function v2With(entries: unknown) {
    return JSON.stringify({
      schemaVersion: 2,
      entries,
      commitments: [],
      reviews: [],
      preferences: DEFAULT_PREFERENCES,
    });
  }

  it("treats a non-object entry value as corrupt-recover, never a silent drop", () => {
    const r = deserialize(v2With({ "2026-06-26": "not-an-entry" }));
    expect(r.status).toBe("corrupt");
  });

  it("treats an entry missing its hard-required fields as corrupt-recover", () => {
    expect(deserialize(v2With({ "2026-06-26": { date: "2026-06-26" } })).status).toBe(
      "corrupt",
    );
    expect(
      deserialize(
        v2With({ "2026-06-26": { date: 42, keystone: "K", notDoing: "", priorities: [] } }),
      ).status,
    ).toBe("corrupt");
    expect(
      deserialize(
        v2With({
          "2026-06-26": { date: "2026-06-26", keystone: "K", notDoing: "", priorities: "x" },
        }),
      ).status,
    ).toBe("corrupt");
  });

  it("accepts a minimal well-shaped entry (optional fields absent)", () => {
    const r = deserialize(
      v2With({ "2026-06-26": { date: "2026-06-26", keystone: "", notDoing: "", priorities: [] } }),
    );
    expect(r.status).toBe("ok");
  });
});

describe("preferences validation (ADR-0019 / decision ⑤: default-fill, load ok)", () => {
  function v2WithPrefs(preferences: unknown) {
    return JSON.stringify({
      schemaVersion: 2,
      entries: { "2026-06-26": entry("2026-06-26", { keystone: "Keep me" }) },
      commitments: [],
      reviews: [],
      preferences,
    });
  }

  it("loads ok and default-fills field-invalid preferences; entries are untouched", () => {
    const r = deserialize(
      v2WithPrefs({ maxPriorities: 99, weekStartsOn: "friday", leveragePrompts: "all" }),
    );
    expect(r.status).toBe("ok");
    expect(r.state.preferences).toEqual(DEFAULT_PREFERENCES);
    expect(r.state.entries["2026-06-26"].keystone).toBe("Keep me");
  });

  it("keeps valid fields while default-filling only the invalid ones", () => {
    const r = deserialize(
      v2WithPrefs({ maxPriorities: 5, weekStartsOn: "someday", leveragePrompts: [] }),
    );
    expect(r.status).toBe("ok");
    expect(r.state.preferences.maxPriorities).toBe(5); // valid — kept
    expect(r.state.preferences.weekStartsOn).toBe("monday"); // invalid — defaulted
    expect(r.state.preferences.leveragePrompts).toEqual([]); // empty array is a valid choice
  });

  it("normalizePreferences is total and drops unknown leverage kinds in canonical order", () => {
    expect(normalizePreferences(null)).toEqual(DEFAULT_PREFERENCES);
    expect(normalizePreferences(undefined)).toEqual(DEFAULT_PREFERENCES);
    expect(normalizePreferences("garbage")).toEqual(DEFAULT_PREFERENCES);
    expect(normalizePreferences({ maxPriorities: 2.5 }).maxPriorities).toBe(3);
    expect(normalizePreferences({ maxPriorities: 1 }).maxPriorities).toBe(1); // lower bound is valid
    expect(
      normalizePreferences({
        leveragePrompts: ["reusable_ip", "made_up_kind", "irreversible_decision"],
      }).leveragePrompts,
    ).toEqual(["irreversible_decision", "reusable_ip"]);
  });

  it("normalizes preferences on the v1 migration path too", () => {
    const v1 = JSON.stringify({
      schemaVersion: 1,
      entries: {},
      commitments: [],
      preferences: { maxPriorities: 0, weekStartsOn: "monday", leveragePrompts: [] },
    });
    const r = deserialize(v1);
    expect(r.status).toBe("ok");
    expect(r.state.preferences.maxPriorities).toBe(3); // invalid 0 — defaulted
    expect(r.state.preferences.weekStartsOn).toBe("monday"); // valid — kept
  });
});

describe("updateEntry (immutability invariant)", () => {
  it("updates today's entry", () => {
    const s = emptyState();
    const next = updateEntry(s, "2026-06-26", entry("2026-06-26", { keystone: "X" }), "2026-06-26");
    expect(next.entries["2026-06-26"].keystone).toBe("X");
    expect(s.entries["2026-06-26"]).toBeUndefined(); // immutable update
  });

  it("refuses to modify a past day", () => {
    const s = emptyState();
    expect(() =>
      updateEntry(s, "2026-06-20", entry("2026-06-20"), "2026-06-26"),
    ).toThrow(/immutable/);
  });
});

describe("entriesAscending", () => {
  it("sorts entries oldest-first for the signals engine", () => {
    const s = emptyState();
    s.entries["2026-06-26"] = entry("2026-06-26");
    s.entries["2026-06-24"] = entry("2026-06-24");
    s.entries["2026-06-25"] = entry("2026-06-25");
    expect(entriesAscending(s).map((e) => e.date)).toEqual([
      "2026-06-24",
      "2026-06-25",
      "2026-06-26",
    ]);
  });
});

describe("createInMemoryRepository", () => {
  it("starts empty and round-trips a save", () => {
    const repo = createInMemoryRepository();
    expect(repo.load().status).toBe("empty");
    const s = emptyState();
    s.entries["2026-06-26"] = entry("2026-06-26", { keystone: "Y" });
    repo.save(s);
    const r = repo.load();
    expect(r.status).toBe("ok");
    expect(r.state.entries["2026-06-26"].keystone).toBe("Y");
  });
});

describe("createLocalStorageRepository", () => {
  it("loads empty from a blank store and round-trips a save", () => {
    const storage = fakeStorage();
    const repo = createLocalStorageRepository(storage);
    expect(repo.load().status).toBe("empty");
    const s = emptyState();
    s.entries["2026-06-26"] = entry("2026-06-26", { keystone: "Z" });
    expect(repo.save(s)).toEqual({ ok: true });
    expect(repo.load().state.entries["2026-06-26"].keystone).toBe("Z");
  });

  it("backs up a corrupt blob WRITE-ONCE and never overwrites it", () => {
    const storage = fakeStorage();
    storage.map.set("momentum-os:v1", "{corrupt");
    const repo = createLocalStorageRepository(storage);

    expect(repo.load().status).toBe("corrupt");
    expect(storage.map.get("momentum-os:v1:corrupt-backup")).toBe("{corrupt");

    // a second corrupt load must NOT overwrite the existing backup
    storage.map.set("momentum-os:v1", "{different-corrupt");
    repo.load();
    expect(storage.map.get("momentum-os:v1:corrupt-backup")).toBe("{corrupt");
  });

  it("returns { ok: false } when the store rejects a write (quota/private mode)", () => {
    const repo = createLocalStorageRepository(fakeStorage({ throwOnSet: true }));
    expect(repo.save(emptyState())).toEqual({ ok: false });
  });
});

describe("setPreferences", () => {
  it("replaces preferences immutably", () => {
    const s = emptyState();
    const next = setPreferences(s, {
      maxPriorities: 2,
      weekStartsOn: "sunday",
      leveragePrompts: [],
    });
    expect(next.preferences.maxPriorities).toBe(2);
    expect(next.preferences.weekStartsOn).toBe("sunday");
    expect(s.preferences.maxPriorities).toBe(3); // original unchanged
  });
});

describe("emptyState", () => {
  it("has the current schema version and empty collections", () => {
    const s: MomentumState = emptyState();
    expect(s.schemaVersion).toBe(SCHEMA_VERSION);
    expect(Object.keys(s.entries)).toHaveLength(0);
    expect(s.commitments).toHaveLength(0);
    expect(s.reviews).toHaveLength(0);
    expect(s.preferences.maxPriorities).toBe(3);
  });
});

describe("schema migration v1 -> v2", () => {
  it("migrates a valid v1 blob to v2 instead of dropping into recovery", () => {
    const v1 = JSON.stringify({
      schemaVersion: 1,
      entries: { "2026-06-26": entry("2026-06-26", { keystone: "Carry over" }) },
      commitments: [{ weekOf: "2026-06-22", commitment: "Protect deep work" }],
      preferences: { maxPriorities: 3, weekStartsOn: "monday", leveragePrompts: [] },
    });
    const r = deserialize(v1);
    expect(r.status).toBe("ok");
    expect(r.state.schemaVersion).toBe(2);
    expect(r.state.reviews).toEqual([]); // added by migration
    expect(r.state.entries["2026-06-26"].keystone).toBe("Carry over"); // preserved
  });
});

describe("setCommitment", () => {
  it("adds and then replaces the commitment for a week", () => {
    let s = emptyState();
    s = setCommitment(s, { weekOf: "2026-06-22", commitment: "First" });
    s = setCommitment(s, { weekOf: "2026-06-22", commitment: "Revised" });
    expect(s.commitments).toHaveLength(1);
    expect(s.commitments[0].commitment).toBe("Revised");
  });
});

describe("closeWeek (append-once verdict)", () => {
  it("appends a review for a fully-elapsed week", () => {
    const s = closeWeek(
      emptyState(),
      { weekOf: "2026-06-15", outcome: "partial", reviewedOn: "2026-06-22" },
      "2026-06-22",
    );
    expect(s.reviews).toHaveLength(1);
    expect(s.reviews[0].outcome).toBe("partial");
  });

  it("refuses to grade a week that has not fully elapsed", () => {
    expect(() =>
      closeWeek(
        emptyState(),
        { weekOf: "2026-06-22", outcome: "kept", reviewedOn: "2026-06-26" },
        "2026-06-26",
      ),
    ).toThrow(/not fully elapsed/);
  });

  it("refuses a second review for the same week (immutable verdict)", () => {
    const once = closeWeek(
      emptyState(),
      { weekOf: "2026-06-15", outcome: "missed", reviewedOn: "2026-06-22" },
      "2026-06-22",
    );
    expect(() =>
      closeWeek(
        once,
        { weekOf: "2026-06-15", outcome: "kept", reviewedOn: "2026-06-23" },
        "2026-06-23",
      ),
    ).toThrow(/re-grade/);
  });
});
