import { randomUUID } from 'node:crypto';
import type { User, UserProfile } from '../testdata/types.js';
import profile from '../testdata/user-profile.json' with { type: 'json' };

/**
 * Builds a synthetic user with a unique email, so that parallel workers and other people
 * using the shared site never collide. `example.com` is reserved and cannot receive mail.
 */
export function buildUser(): User {
  const id = randomUUID().slice(0, 12);

  return {
    ...(profile as UserProfile),
    name: `Quinn ${id}`,
    email: `qa.auto.${id}@example.com`,
    password: `Pw-${randomUUID()}`,
  };
}
