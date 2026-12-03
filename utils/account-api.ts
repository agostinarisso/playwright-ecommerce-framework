import type { APIRequestContext, APIResponse } from '@playwright/test';
import type { User } from '../testdata/types.js';

export interface ApiResult {
  responseCode: number;
  message: string;
}

/**
 * Client for the account endpoints of the application under test.
 *
 * The API answers HTTP 200 even when an operation fails; the real status travels in the body
 * as `responseCode`. Every method here checks the body, never only the HTTP status.
 */
export class AccountApi {
  constructor(private readonly request: APIRequestContext) {}

  async createAccount(user: User): Promise<void> {
    const response = await this.request.post('/api/createAccount', { form: toForm(user) });
    const result = await parseResult(response);

    if (result.responseCode !== 201) {
      throw new Error(`Could not create ${user.email}: ${result.responseCode} ${result.message}`);
    }
  }

  /** Safe to call in teardown: an account that does not exist is not an error. */
  async deleteAccountIfExists(user: Pick<User, 'email' | 'password'>): Promise<void> {
    const response = await this.request.delete('/api/deleteAccount', {
      form: { email: user.email, password: user.password },
    });
    const result = await parseResult(response);

    if (result.responseCode !== 200 && result.responseCode !== 404) {
      throw new Error(`Could not delete ${user.email}: ${result.responseCode} ${result.message}`);
    }
  }

  async accountExists(email: string): Promise<boolean> {
    const response = await this.request.get('/api/getUserDetailByEmail', { params: { email } });
    const { responseCode, message } = await parseResult(response);

    if (responseCode !== 200 && responseCode !== 404) {
      throw new Error(`Could not look up ${email}: ${responseCode} ${message}`);
    }
    return responseCode === 200;
  }
}

async function parseResult(response: APIResponse): Promise<ApiResult> {
  const text = await response.text();
  let body: unknown;

  try {
    body = JSON.parse(text);
  } catch {
    throw new Error(
      `Expected JSON from ${response.url()}, got HTTP ${response.status()}: ${text.slice(0, 200)}`,
    );
  }

  if (typeof body !== 'object' || body === null || !('responseCode' in body)) {
    throw new Error(`Unexpected response from ${response.url()}: ${text.slice(0, 200)}`);
  }

  const message = 'message' in body && typeof body.message === 'string' ? body.message : '';
  return { responseCode: Number(body.responseCode), message };
}

function toForm(user: User): Record<string, string> {
  return {
    name: user.name,
    email: user.email,
    password: user.password,
    title: user.title,
    birth_date: user.birthDay,
    birth_month: user.birthMonth,
    birth_year: user.birthYear,
    firstname: user.firstName,
    lastname: user.lastName,
    company: user.company,
    address1: user.address1,
    address2: user.address2,
    country: user.country,
    zipcode: user.zipcode,
    state: user.state,
    city: user.city,
    mobile_number: user.mobileNumber,
  };
}
