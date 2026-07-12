"use client";

import * as React from "react";
import { requestPersistentStorage } from "@/lib/storage";

/**
 * Fire-and-forget durability hint, mounted once at the app root. Asks the browser
 * to keep the on-device ledger out of the eviction pool (see lib/storage.ts).
 * Invisible and best-effort; the user-facing durability guarantee remains export.
 */
export function PersistStorage() {
  React.useEffect(() => {
    if (typeof navigator !== "undefined" && navigator.storage) {
      void requestPersistentStorage(navigator.storage);
    }
  }, []);
  return null;
}
