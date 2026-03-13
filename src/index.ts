import type { TestInfo } from "@playwright/test";

/**
 * Wraps an afterEach callback so it only runs when the test was NOT
 * dynamically skipped (i.e. `test.skip()` was called inside the test body).
 *
 * Reads as a sentence at the call site:
 *   test.afterEach(ifNotSkipped(async () => { ... }))
 *
 * The callback receives `testInfo` but not Playwright fixtures.
 * If you need fixture access, use the transparent install approach instead:
 * import 'playwright-skip-aftereach-plugin/install' in playwright.config.ts.
 *
 * @example
 * test.afterEach(ifNotSkipped(async () => {
 *   await cleanup();
 * }));
 *
 * test.afterEach(ifNotSkipped(async (testInfo) => {
 *   console.log(testInfo.title);
 * }));
 */
export function ifNotSkipped(
  fn: (testInfo: TestInfo) => Promise<void> | void
): ({}: object, testInfo: TestInfo) => Promise<void> {
  return async ({}: object, testInfo: TestInfo) => {
    if (testInfo.status === "skipped") return;
    await fn(testInfo);
  };
}
