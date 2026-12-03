import type { Locator } from '@playwright/test';

/**
 * Waits for an element and reports whether it showed up. For checks that something must NOT
 * happen: a plain "not visible" assertion would pass before the application had time to react.
 */
export async function appears(locator: Locator, timeout = 10_000): Promise<boolean> {
  return locator.waitFor({ state: 'visible', timeout }).then(
    () => true,
    () => false,
  );
}
