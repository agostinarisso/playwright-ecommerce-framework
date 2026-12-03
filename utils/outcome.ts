import { errors, type Locator } from '@playwright/test';

/**
 * Tells whether something happened before its timeout. Only a timeout means "it did not happen":
 * any other error (closed page, ambiguous locator) is rethrown, so that a broken check can never
 * pass as proof that something did not occur.
 */
export async function happened(expected: Promise<unknown>): Promise<boolean> {
  try {
    await expected;
    return true;
  } catch (error) {
    if (error instanceof errors.TimeoutError) return false;
    throw error;
  }
}

/**
 * For checks that something must NOT show up: a plain "not visible" assertion would pass before
 * the application had time to react.
 */
export async function appears(locator: Locator, timeout = 10_000): Promise<boolean> {
  return happened(locator.waitFor({ state: 'visible', timeout }));
}
