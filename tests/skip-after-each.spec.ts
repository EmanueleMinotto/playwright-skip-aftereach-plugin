/**
 * Integration tests for playwright-skip-aftereach-plugin.
 *
 * The plugin is activated via the import side-effect in playwright.config.ts.
 * This file imports ONLY from @playwright/test — exactly as user spec files would.
 */
import { test, expect } from "@playwright/test";

// ---------------------------------------------------------------------------
// Basic skip behaviour
// ---------------------------------------------------------------------------
test.describe("afterEach is suppressed when test is dynamically skipped", () => {
  const calls: string[] = [];

  test.afterEach(async () => {
    calls.push("afterEach");
  });

  test("passing test — afterEach should run", async () => {
    expect(true).toBe(true);
  });

  test("dynamically skipped test — afterEach should NOT run", async () => {
    test.skip();
  });

  test("afterEach ran exactly once (passing test only)", async () => {
    expect(calls).toEqual(["afterEach"]);
  });
});

// ---------------------------------------------------------------------------
// Fixture injection is preserved after the patch
// ---------------------------------------------------------------------------
test.describe("Playwright fixture injection still works after the patch", () => {
  const events: string[] = [];

  test.afterEach(async ({ page }, testInfo) => {
    // 'page' must be injected correctly through the transparent wrapper
    events.push(`${testInfo.title}:${typeof page}`);
  });

  test("fixture injection works — page is injected", async ({ page }) => {
    expect(page).toBeDefined();
  });

  test("skipped — fixture afterEach also suppressed", async () => {
    test.skip();
  });

  test("fixture afterEach ran for passing, not for skipped", async () => {
    const forPassing = events.filter((e) =>
      e.includes("fixture injection works")
    );
    const forSkipped = events.filter((e) =>
      e.includes("skipped — fixture afterEach also suppressed")
    );

    expect(forPassing).toHaveLength(1);
    expect(forPassing[0]).toMatch(/:object$/); // page was injected
    expect(forSkipped).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// afterEach with a title (test.afterEach('title', fn))
// ---------------------------------------------------------------------------
test.describe("afterEach with a title string is also patched", () => {
  const calls: string[] = [];

  test.afterEach("named hook", async () => {
    calls.push("named-hook");
  });

  test("passing — named hook runs", async () => {
    expect(true).toBe(true);
  });

  test("skipped — named hook suppressed", async () => {
    test.skip();
  });

  test("named hook ran once", async () => {
    expect(calls).toEqual(["named-hook"]);
  });
});
