/**
 * Best-effort durable storage.
 *
 * `localStorage` is script-writable, "best-effort" storage: Safari 17+ (and other
 * engines) may EVICT it under storage pressure or when over quota. For a
 * local-first app whose ONLY copy of the ledger lives on-device, an eviction is
 * unrecoverable data loss. Requesting persistent mode exempts the origin from
 * that eviction pool where the browser grants it — and an installed / home-screen
 * web app is an explicit favorable heuristic for the grant.
 *
 * Verified fact: WebKit "Updates to Storage Policy" (blog 14403, 2023-09-18) —
 * best-effort origins "can be evicted"; persistent-mode origins are excluded.
 * MDN `StorageManager.persist` documents the Promise<boolean> grant.
 *
 * This is a durability HINT, not a guarantee (the grant is heuristic, it does not
 * survive a user "Clear Website Data", and it does not merge the separate
 * Safari-tab vs. home-screen storage silos on iOS). The durable escape hatch
 * remains user-initiated export. The helper is feature-detected and non-throwing:
 * absent on iOS < 17 and older engines, where it silently reports `unsupported`.
 */

/** Minimal surface we depend on, so tests can pass a fake (no DOM required). */
export interface PersistCapableStorageManager {
  persist?: () => Promise<boolean>;
  persisted?: () => Promise<boolean>;
}

export type PersistOutcome =
  | { supported: false }
  | { supported: true; persisted: boolean };

/**
 * Ask the browser to keep this origin's storage out of the eviction pool.
 * Idempotent: if storage is already persisted we don't re-invoke the heuristic.
 * Never throws — a rejected/absent API degrades to `{ supported: false }`.
 */
export async function requestPersistentStorage(
  manager: PersistCapableStorageManager | undefined,
): Promise<PersistOutcome> {
  if (!manager || typeof manager.persist !== "function") {
    return { supported: false };
  }
  try {
    if (typeof manager.persisted === "function") {
      const already = await manager.persisted();
      if (already) return { supported: true, persisted: true };
    }
    const granted = await manager.persist();
    return { supported: true, persisted: granted };
  } catch {
    return { supported: false };
  }
}
