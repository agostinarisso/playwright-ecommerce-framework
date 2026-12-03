import type { Locator } from '@playwright/test';

/**
 * Clicks only after the document has fired `DOMContentLoaded`. Page objects use it for clicks.
 *
 * On this site Firefox intermittently ignores a click made while the document is still being
 * parsed: Playwright reports it as performed, but no navigation starts. See docs/DEBUGGING.md.
 * `load` is deliberately not used: it also waits for every image and third-party resource.
 */
export async function clickWhenReady(locator: Locator): Promise<void> {
  await locator.page().waitForLoadState('domcontentloaded');
  await locator.click();
}
