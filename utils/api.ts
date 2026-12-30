import { randomUUID } from 'node:crypto';
import { config } from './config';

/**
 * Thin client for the store API (https://api.demoblaze.com), used only to set
 * up test data quickly: accounts and logged-in carts. The behaviour under test
 * is always exercised through the UI.
 */

export interface TestUser {
  username: string;
  password: string;
}

/** The same encoding the store's sign-up and log-in forms apply to a password. */
function encodePassword(password: string): string {
  return Buffer.from(password, 'utf-8').toString('base64');
}

async function post<T = unknown>(endpoint: string, body: unknown): Promise<T> {
  const response = await fetch(`${config.apiUrl}/${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const text = await response.text();
  if (!response.ok) {
    throw new Error(`POST /${endpoint} failed: HTTP ${response.status} ${text.slice(0, 200)}`);
  }
  return (text ? JSON.parse(text) : undefined) as T;
}

/** A username no other run will use: qe_<time>_<random>. */
export function uniqueUsername(prefix = 'qe'): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

/** Creates a new account and returns its credentials. */
export async function createUser(password = 'Abcd1234'): Promise<TestUser> {
  const user = { username: uniqueUsername(), password };
  const result = await post<{ errorMessage?: string } | string | undefined>('signup', {
    username: user.username,
    password: encodePassword(user.password),
  });
  if (result && typeof result === 'object' && result.errorMessage) {
    throw new Error(`Could not create test user ${user.username}: ${result.errorMessage}`);
  }
  return user;
}

/** Logs in through the API and returns the session token the site keeps in the "tokenp_" cookie. */
export async function loginToken(user: TestUser): Promise<string> {
  const result = await post<string | { errorMessage?: string }>('login', {
    username: user.username,
    password: encodePassword(user.password),
  });
  if (typeof result !== 'string') {
    throw new Error(`API login failed for ${user.username}: ${result?.errorMessage ?? 'no token returned'}`);
  }
  return result.replace('Auth_token: ', '').trim();
}

/** Product IDs in a logged-in account's cart. */
export async function accountCart(token: string): Promise<number[]> {
  const result = await post<{ Items?: { prod_id: number }[] }>('viewcart', { cookie: token, flag: true });
  return (result?.Items ?? []).map((i) => i.prod_id);
}

/** Adds a product to a logged-in account's cart. */
export async function addToAccountCart(token: string, productId: number): Promise<void> {
  await post('addtocart', { id: randomUUID(), cookie: token, prod_id: productId, flag: true });
}

/** Whether an account with this username exists (a log in that does not answer "User does not exist."). */
export async function accountExists(username: string): Promise<boolean> {
  const result = await post<string | { errorMessage?: string }>('login', {
    username,
    password: encodePassword('not-the-password-1'),
  });
  return !(typeof result === 'object' && result?.errorMessage === 'User does not exist.');
}
