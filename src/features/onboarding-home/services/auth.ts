import { attempt, noAttempts, type Attempts, type SignInResult } from "../lib/auth";
import { strongPassword } from "../lib/profile";
import type { SignUpAnswers } from "../lib/sign-up";

// Stand-in for the sign-in API. The real calls run on the server: it checks the password, counts
// wrong tries, sends the emails and the SMS, and sets a secure session cookie. Nothing typed here
// is kept.

const wait = () => new Promise((done) => setTimeout(done, 400));
const attempts = new Map<string, Attempts>();
const key = (email: string) => email.trim().toLowerCase();

/** Mock: there are no accounts, so any password that could be one is right; a shorter one is wrong. */
export async function signIn(input: {
  email: string;
  password: string;
  /** Keep the session after the browser closes. */
  remember: boolean;
}): Promise<SignInResult> {
  await wait();
  const id = key(input.email);
  const right = strongPassword(input.password);
  const { result, after } = attempt(attempts.get(id) ?? noAttempts, right, Date.now());
  attempts.set(id, after);
  return result;
}

export async function signOut(): Promise<void> {
  await wait();
}

/** Answers the same whether or not the email has an account, so nobody can test for one. */
export async function requestPasswordReset(email: string): Promise<void> {
  await wait();
  if (!email) throw new Error("invalid");
}

/** The link in the email carries the token. A new password also ends the lock. */
export async function resetPassword(token: string, password: string): Promise<void> {
  await wait();
  if (!token || !strongPassword(password)) throw new Error("invalid");
  attempts.clear();
}

/** The email and the role come from the invite on the server, never from this form. */
export async function acceptInvite(
  token: string,
  input: { fullName: string; password: string },
): Promise<void> {
  await wait();
  if (!token || !input.fullName.trim() || !strongPassword(input.password)) {
    throw new Error("invalid");
  }
}

export async function sendCode(mobile: string): Promise<void> {
  await wait();
  if (!mobile) throw new Error("invalid");
}

/** Mock: every code is right but 000000, so the error can be seen. */
export async function verifyCode(mobile: string, code: string): Promise<boolean> {
  await wait();
  return Boolean(mobile) && code !== "000000";
}

export async function createAccount(input: {
  email: string;
  fullName: string;
  mobile: string;
  password: string;
}): Promise<void> {
  await wait();
  if (!input.email || !input.fullName || !input.mobile || !strongPassword(input.password)) {
    throw new Error("invalid");
  }
}

export async function saveAnswers(answers: SignUpAnswers): Promise<void> {
  await wait();
  void answers;
}
