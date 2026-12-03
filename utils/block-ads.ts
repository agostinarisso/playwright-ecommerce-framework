import type { BrowserContext } from '@playwright/test';

const AD_HOSTS =
  /googlesyndication\.com|doubleclick\.net|googleadservices\.com|adtrafficquality\.google/;

/** Third-party ads overlay buttons and change the layout, a source of flakiness we do not test. */
export async function blockAds(context: BrowserContext): Promise<void> {
  await context.route(
    (url) => AD_HOSTS.test(url.hostname),
    (route) => route.abort(),
  );
}
