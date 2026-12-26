import { createHmac, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scryptAsync = promisify(scrypt);

/**
 * A hash of a random throwaway password. Unknown emails are checked against it so a wrong
 * email takes as long as a wrong password, and response times don't reveal who has an account.
 */
const DECOY_HASH = "scrypt$16384$8$1$NnjXfZkM92qcainFLKvxBw$Al1RIEYZwqDcRlgzj1o27O8ZcBF66z1LyQU7Cw3z6Lg";

/** Hash a password with scrypt, a memory-hard key-derivation function built into Node. */
export async function hashPassword(password) {
  const N = 16384, r = 8, p = 1;
  const salt = randomBytes(16);
  const hash = await scryptAsync(password, salt, 32, { N, r, p });
  return `scrypt$${N}$${r}$${p}$${salt.toString("base64url")}$${hash.toString("base64url")}`;
}

/** Constant-time check of a password against a stored "scrypt$N$r$p$salt$hash" string. */
export async function verifyPassword(password, stored) {
  const parts = String(stored || DECOY_HASH).split("$");
  if (parts.length !== 6 || parts[0] !== "scrypt") return false;
  const [, N, r, p, saltB64, hashB64] = parts;
  const expected = Buffer.from(hashB64, "base64url");
  const actual = await scryptAsync(String(password ?? ""), Buffer.from(saltB64, "base64url"), expected.length, {
    N: Number(N), r: Number(r), p: Number(p),
  });
  return timingSafeEqual(actual, expected);
}

/** Run the same work as a real check, for accounts that don't exist. Always false. */
export async function verifyAgainstDecoy(password) {
  await verifyPassword(password, DECOY_HASH);
  return false;
}

export function randomToken(bytes = 32) {
  return randomBytes(bytes).toString("base64url");
}

function hmac(secret, value) {
  return createHmac("sha256", secret).update(value).digest("base64url");
}

/** "payload.signature": tamper-evident, not encrypted. */
export function sign(value, secret) {
  return `${value}.${hmac(secret, value)}`;
}

/** Returns the payload if the signature matches, otherwise null. */
export function unsign(token, secret) {
  if (typeof token !== "string") return null;
  const dot = token.lastIndexOf(".");
  if (dot <= 0) return null;
  const value = token.slice(0, dot);
  const given = Buffer.from(token.slice(dot + 1));
  const expected = Buffer.from(hmac(secret, value));
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  return value;
}

export function safeEqual(a, b) {
  const x = Buffer.from(String(a ?? ""));
  const y = Buffer.from(String(b ?? ""));
  return x.length === y.length && x.length > 0 && timingSafeEqual(x, y);
}
