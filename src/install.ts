/**
 * Transparent installer for playwright-skip-aftereach-plugin.
 *
 * Import this module once in `playwright.config.ts` (as a side effect):
 *
 *   import 'playwright-skip-aftereach-plugin/install';
 *
 * After that, every `test.afterEach(...)` call across all spec files will
 * automatically skip execution when the test was dynamically skipped via
 * `test.skip()` — no changes needed in the spec files themselves.
 *
 * How it works
 * ------------
 * Playwright workers load `playwright.config.ts` before requiring spec files.
 * `@playwright/test` exports a singleton `test` object held in Node's module
 * cache. Patching `test.afterEach` here therefore affects every subsequent
 * call in every spec file running in that worker process.
 *
 * Fixture injection is preserved by overriding `Function.prototype.toString`
 * on each wrapper so that Playwright still sees the original parameter
 * destructuring and injects the correct fixtures.
 */

import { test } from "@playwright/test";
import type { TestInfo } from "@playwright/test";

// Guard against double-installation (e.g. when the config is re-evaluated).
const INSTALLED = Symbol.for("playwright-skip-aftereach-plugin:installed");
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const testAny = test as any;
if (testAny[INSTALLED]) {
  // already installed in this process — nothing to do
} else {
  testAny[INSTALLED] = true;

  type AnyFn = (args: unknown, testInfo: TestInfo) => Promise<void> | void;

  /**
   * Wraps `fn` in a function that is a no-op when the test was skipped.
   *
   * The wrapper's `toString()` returns the *original* source so that
   * Playwright's fixture-name extractor (which calls `fn.toString()` and
   * parses the destructuring pattern of the first parameter) still sees the
   * real signature and injects the right fixtures.
   */
  function wrapWithSkipCheck(fn: AnyFn): AnyFn {
    const wrapper: AnyFn = async function (args, testInfo) {
      if (testInfo.status === "skipped") return;
      await fn(args, testInfo);
    };

    Object.defineProperty(wrapper, "toString", {
      value: () => fn.toString(),
      configurable: true,
      writable: true,
    });

    return wrapper;
  }

  // Capture the original method before patching.
  const originalAfterEach = test.afterEach.bind(test);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (test as any).afterEach = function (
    titleOrFn: string | AnyFn,
    fn?: AnyFn
  ): void {
    if (typeof titleOrFn === "function") {
      // afterEach(fn)
      return (originalAfterEach as (fn: AnyFn) => void)(
        wrapWithSkipCheck(titleOrFn)
      );
    }
    // afterEach(title, fn)
    return (originalAfterEach as (title: string, fn?: AnyFn) => void)(
      titleOrFn,
      fn ? wrapWithSkipCheck(fn) : fn
    );
  };
}
