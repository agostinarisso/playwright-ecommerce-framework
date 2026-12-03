import type { BrowserContext, TestInfo } from '@playwright/test';

/**
 * Annotates the test when the application answers a page navigation with a server error, so the
 * report tells an outage of the shared site apart from a broken locator. It never changes the
 * result of a test.
 */
export function reportServerErrors(context: BrowserContext, testInfo: TestInfo): void {
  context.on('response', (response) => {
    if (response.status() >= 500 && response.request().isNavigationRequest()) {
      testInfo.annotations.push({
        type: 'aut-server-error',
        description: `HTTP ${response.status()} on ${response.url()}`,
      });
    }
  });
}
