import type { Page, Route } from '@playwright/test';

/** Marks responses created by a test, so they are not reported as outages of the application. */
export const MOCKED_HEADER = 'x-mocked-by-test';

export const ADD_TO_CART = '**/add_to_cart/*';
export const DELETE_CART = '**/delete_cart/*';

export async function answerWith(page: Page, url: string, status: number): Promise<void> {
  await page.route(url, (route) =>
    route.fulfill({
      status,
      headers: { [MOCKED_HEADER]: 'true' },
      contentType: 'text/html',
      body: '',
    }),
  );
}

export async function dropConnection(page: Page, url: string): Promise<void> {
  await page.route(url, (route) => route.abort('connectionfailed'));
}

/**
 * Holds matching requests until `release` is called, which simulates a slow server in a
 * deterministic way, without timers.
 */
export async function holdRequests(
  page: Page,
  url: string,
): Promise<{ release: () => Promise<void> }> {
  const held: Route[] = [];
  await page.route(url, (route) => {
    held.push(route);
  });

  return {
    release: async () => {
      await Promise.all(held.splice(0).map((route) => route.continue()));
    },
  };
}
