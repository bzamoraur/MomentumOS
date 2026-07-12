import { describe, it, expect } from "vitest";
import {
  requestPersistentStorage,
  type PersistCapableStorageManager,
} from "./storage";

describe("requestPersistentStorage", () => {
  it("reports unsupported when the Storage API is absent", async () => {
    expect(await requestPersistentStorage(undefined)).toEqual({
      supported: false,
    });
  });

  it("reports unsupported when persist() is missing (iOS < 17)", async () => {
    const mgr: PersistCapableStorageManager = { persisted: async () => false };
    expect(await requestPersistentStorage(mgr)).toEqual({ supported: false });
  });

  it("requests persistence and reports the grant", async () => {
    const mgr: PersistCapableStorageManager = {
      persisted: async () => false,
      persist: async () => true,
    };
    expect(await requestPersistentStorage(mgr)).toEqual({
      supported: true,
      persisted: true,
    });
  });

  it("reports a denied grant without throwing", async () => {
    const mgr: PersistCapableStorageManager = {
      persisted: async () => false,
      persist: async () => false,
    };
    expect(await requestPersistentStorage(mgr)).toEqual({
      supported: true,
      persisted: false,
    });
  });

  it("is idempotent: does not re-invoke persist() when already persisted", async () => {
    let persistCalls = 0;
    const mgr: PersistCapableStorageManager = {
      persisted: async () => true,
      persist: async () => {
        persistCalls++;
        return true;
      },
    };
    expect(await requestPersistentStorage(mgr)).toEqual({
      supported: true,
      persisted: true,
    });
    expect(persistCalls).toBe(0);
  });

  it("works when persisted() is unavailable but persist() exists", async () => {
    const mgr: PersistCapableStorageManager = { persist: async () => true };
    expect(await requestPersistentStorage(mgr)).toEqual({
      supported: true,
      persisted: true,
    });
  });

  it("degrades to unsupported when persist() rejects", async () => {
    const mgr: PersistCapableStorageManager = {
      persist: async () => {
        throw new Error("SecurityError");
      },
    };
    expect(await requestPersistentStorage(mgr)).toEqual({ supported: false });
  });

  it("degrades to unsupported when persisted() rejects", async () => {
    const mgr: PersistCapableStorageManager = {
      persisted: async () => {
        throw new Error("SecurityError");
      },
      persist: async () => true,
    };
    expect(await requestPersistentStorage(mgr)).toEqual({ supported: false });
  });
});
