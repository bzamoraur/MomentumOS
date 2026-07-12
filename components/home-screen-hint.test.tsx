// @vitest-environment jsdom
import { describe, it, expect, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { HomeScreenHint, isStandaloneDisplay } from "./home-screen-hint";

/** Build a minimal Window-like stub for the pure predicate. */
function fakeWindow(opts: {
  displayModeStandalone?: boolean;
  iosStandalone?: boolean;
}): Window {
  return {
    matchMedia: (q: string) => ({
      matches: opts.displayModeStandalone === true && q.includes("standalone"),
    }),
    navigator: { standalone: opts.iosStandalone },
  } as unknown as Window;
}

describe("isStandaloneDisplay", () => {
  it("is true when display-mode is standalone", () => {
    expect(isStandaloneDisplay(fakeWindow({ displayModeStandalone: true }))).toBe(
      true,
    );
  });

  it("is true for legacy iOS navigator.standalone", () => {
    expect(isStandaloneDisplay(fakeWindow({ iosStandalone: true }))).toBe(true);
  });

  it("is false in a plain browser tab", () => {
    expect(isStandaloneDisplay(fakeWindow({}))).toBe(false);
  });
});

describe("HomeScreenHint", () => {
  const original = window.matchMedia;
  afterEach(() => {
    window.matchMedia = original;
  });

  it("shows the home-screen tip when not standalone", async () => {
    window.matchMedia = ((): MediaQueryList =>
      ({ matches: false }) as MediaQueryList) as typeof window.matchMedia;
    render(<HomeScreenHint />);
    expect(await screen.findByText(/add Momentum to your Home Screen/i)).toBeInTheDocument();
  });

  it("stays hidden when running as a home-screen app", () => {
    window.matchMedia = ((q: string): MediaQueryList =>
      ({ matches: q.includes("standalone") }) as MediaQueryList) as typeof window.matchMedia;
    render(<HomeScreenHint />);
    expect(screen.queryByText(/add Momentum to your Home Screen/i)).toBeNull();
  });
});
