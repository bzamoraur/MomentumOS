// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ExportButtons } from "./export-buttons";
import { toJSON, toMarkdown } from "@/lib/export";
import { emptyState } from "@/lib/repository";
import type { MomentumState } from "@/lib/repository";

/**
 * The export path is the corrupt-recovery ESCAPE HATCH — the only way the user
 * rescues their ledger. These tests pin the downloaded bytes exactly, so a
 * refactor can't silently break the one data-rescue path (audit §10).
 */

type Captured = { blob: Blob; download: string };

/** jsdom's Blob has no .text(); FileReader is the supported read path. */
function blobText(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsText(blob);
  });
}

let captured: Captured[];
let realCreate: typeof URL.createObjectURL;
let realRevoke: typeof URL.revokeObjectURL;
let clickSpy: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  captured = [];
  realCreate = URL.createObjectURL;
  realRevoke = URL.revokeObjectURL;
  let pending: Blob | null = null;
  URL.createObjectURL = ((blob: Blob) => {
    pending = blob;
    return "blob:fake-url";
  }) as typeof URL.createObjectURL;
  URL.revokeObjectURL = (() => {}) as typeof URL.revokeObjectURL;
  // The anchor is created, clicked, and removed synchronously — capture the
  // download filename at click time, paired with the blob just registered.
  clickSpy = vi
    .spyOn(HTMLAnchorElement.prototype, "click")
    .mockImplementation(function (this: HTMLAnchorElement) {
      if (pending) captured.push({ blob: pending, download: this.download });
      pending = null;
    });
});

afterEach(() => {
  URL.createObjectURL = realCreate;
  URL.revokeObjectURL = realRevoke;
  clickSpy.mockRestore();
});

function sampleState(): MomentumState {
  const s = emptyState();
  s.entries["2026-06-26"] = {
    date: "2026-06-26",
    keystone: "Ship the export test",
    keystoneProtected: true,
    notDoing: "No refactors today",
    priorities: [{ id: "p1", title: "Pin the bytes", done: true }],
  };
  s.commitments = [{ weekOf: "2026-06-22", commitment: "Protect deep work" }];
  s.reviews = [
    { weekOf: "2026-06-15", outcome: "kept", outcomeNote: "held", reviewedOn: "2026-06-22" },
  ];
  return s;
}

describe("ExportButtons (normal state)", () => {
  it("downloads the JSON export byte-exact as momentum-os.json", async () => {
    const user = userEvent.setup();
    const state = sampleState();
    render(<ExportButtons state={state} />);

    await user.click(screen.getByRole("button", { name: "Export JSON" }));

    expect(captured).toHaveLength(1);
    expect(captured[0].download).toBe("momentum-os.json");
    expect(captured[0].blob.type).toBe("application/json");
    expect(await blobText(captured[0].blob)).toBe(toJSON(state));
  });

  it("downloads the Markdown export byte-exact as momentum-os.md", async () => {
    const user = userEvent.setup();
    const state = sampleState();
    render(<ExportButtons state={state} />);

    await user.click(screen.getByRole("button", { name: "Export Markdown" }));

    expect(captured).toHaveLength(1);
    expect(captured[0].download).toBe("momentum-os.md");
    expect(captured[0].blob.type).toBe("text/markdown");
    expect(await blobText(captured[0].blob)).toBe(toMarkdown(state));
  });

  it("renders nothing without a state (and without a rawOverride)", () => {
    const { container } = render(<ExportButtons />);
    expect(container).toBeEmptyDOMElement();
  });
});

describe("ExportButtons (recovery: rawOverride)", () => {
  it("exports the archived raw blob byte-exact — even when it is not valid JSON", async () => {
    const user = userEvent.setup();
    const raw = '{corrupt-not-json ✂ "half';
    render(<ExportButtons rawOverride={raw} />);

    // Recovery shows exactly one affordance: rescue the bytes.
    expect(screen.queryByRole("button", { name: "Export JSON" })).toBeNull();
    await user.click(screen.getByRole("button", { name: "Export backup" }));

    expect(captured).toHaveLength(1);
    expect(captured[0].download).toBe("momentum-os-backup.json");
    expect(await blobText(captured[0].blob)).toBe(raw);
  });

  it("prefers rawOverride over state when both are passed (recovery wins)", async () => {
    const user = userEvent.setup();
    render(<ExportButtons state={sampleState()} rawOverride="raw-wins" />);

    await user.click(screen.getByRole("button", { name: "Export backup" }));
    expect(await blobText(captured[0].blob)).toBe("raw-wins");
  });
});
