import { SESSION, sessionSecret } from "./config.js";
import { clearCookie, isSecure, parseCookies, serializeCookie } from "./cookies.js";
import { sign, unsign } from "./crypto.js";

export const SESSION_COOKIE = "aurora_session";

/**
 * A stateless session: a signed, HttpOnly cookie carrying who you are and when it expires.
 * The signature (HMAC-SHA256 with SESSION_SECRET) means it can't be edited or forged.
 */
export function createSessionCookie(request, member, { remember = false, now = Date.now() } = {}) {
  const ttl = remember ? SESSION.rememberSeconds : SESSION.ttlSeconds;
  const payload = {
    sub: member.email,
    name: member.displayName,
    exp: Math.floor(now / 1000) + ttl,
  };
  const token = sign(Buffer.from(JSON.stringify(payload)).toString("base64url"), sessionSecret());
  return serializeCookie(SESSION_COOKIE, token, {
    // Without "keep me signed in" this is a browser-session cookie; the token still expires in 12h.
    maxAge: remember ? ttl : undefined,
    secure: isSecure(request),
  });
}

/** The signed-in member, or null if the cookie is missing, tampered with or expired. */
export function readSession(request, { now = Date.now() } = {}) {
  const token = parseCookies(request)[SESSION_COOKIE];
  if (!token) return null;
  const value = unsign(token, sessionSecret());
  if (!value) return null;
  try {
    const payload = JSON.parse(Buffer.from(value, "base64url").toString("utf8"));
    if (typeof payload.exp !== "number" || payload.exp * 1000 <= now) return null;
    return { email: payload.sub, displayName: payload.name };
  } catch {
    return null;
  }
}

export function clearSessionCookie(request) {
  return clearCookie(SESSION_COOKIE, { secure: isSecure(request) });
}
