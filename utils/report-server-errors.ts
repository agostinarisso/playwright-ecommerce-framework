import type { BrowserContext, TestInfo } from '@playwright/test';
import { env } from '../config/env.js';
import { MOCKED_HEADER } from './network-mocks.js';

const WATCHED_TYPES = new Set(['document', 'xhr', 'fetch']);

/**
 * Annotates the test when the application answers a navigation or a background request with a
 * server error, so the report tells an outage of the shared site apart from a broken locator.
 * It never changes the result of a test.
 */
export function reportServerErrors(context: BrowserContext, testInfo: TestInfo): void {
  const appOrigin = new URL(env.baseUrl).origin;

  context.on('response', (response) => {
    if (
      response.status() >= 500 &&
      !(MOCKED_HEADER in response.headers()) &&
      WATCHED_TYPES.has(response.request().resourceType()) &&
      new URL(response.url()).origin === appOrigin
    ) {
      testInfo.annotations.push({
        type: 'aut-server-error',
        description: `HTTP ${response.status()} on ${response.url()}`,
      });
    }
  });
}
