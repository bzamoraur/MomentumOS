"use client";

import * as React from "react";

/** True when the app is running as an installed / home-screen web app. */
export function isStandaloneDisplay(win: Window): boolean {
  const displayMode =
    win.matchMedia?.("(display-mode: standalone)").matches === true;
  const iosStandalone =
    (win.navigator as Navigator & { standalone?: boolean }).standalone === true;
  return displayMode || iosStandalone;
}

/**
 * A one-line, non-nagging nudge to open Momentum from its Home-Screen icon.
 *
 * Why: on iOS the same URL opened in a Safari TAB uses a SEPARATE storage silo
 * from the installed home-screen app, so a user who sometimes taps a bookmark
 * instead of the icon can hit an empty store and conclude their record vanished.
 * Shown only when NOT already standalone. Detection runs after mount to avoid an
 * SSR/hydration mismatch. No CTA and no dismissal state — kept deliberately quiet.
 */
export function HomeScreenHint() {
  const [show, setShow] = React.useState(false);
  React.useEffect(() => {
    setShow(!isStandaloneDisplay(window));
  }, []);

  if (!show) return null;

  return (
    <p className="rounded-lg border border-border bg-muted/40 px-4 py-2.5 text-xs leading-relaxed text-muted-foreground">
      Tip: add Momentum to your Home Screen and open it from that icon. Your
      record lives in this browser — a home-screen app keeps it in one place.
    </p>
  );
}
