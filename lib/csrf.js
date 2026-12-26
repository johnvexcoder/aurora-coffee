import { isSecure, parseCookies, serializeCookie } from "./cookies.js";
import { randomToken, safeEqual } from "./crypto.js";

export const CSRF_COOKIE = "aurora_csrf";
export const CSRF_FIELD = "_csrf";

/**
 * Double-submit CSRF protection: every form carries a random token that must match an
 * HttpOnly, SameSite=Strict cookie. Another site can make your browser send the cookie,
 * but it can't read it to put the same value in the form.
 */
export function issueCsrf(request, { rotate = false } = {}) {
  const existing = parseCookies(request)[CSRF_COOKIE];
  if (existing && !rotate && /^[A-Za-z0-9_-]{43}$/.test(existing)) {
    return { token: existing, cookie: null };
  }
  const token = randomToken(32);
  return {
    token,
    cookie: serializeCookie(CSRF_COOKIE, token, { sameSite: "Strict", secure: isSecure(request) }),
  };
}

/** True only if the form token matches the cookie and the request came from this site. */
export function verifyCsrf(request, formToken) {
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin" && site !== "none") return false;

  const origin = request.headers.get("origin");
  if (origin && origin !== "null") {
    const host = request.headers.get("x-forwarded-host") || request.headers.get("host") || new URL(request.url).host;
    if (new URL(origin).host !== host) return false;
  }

  return safeEqual(parseCookies(request)[CSRF_COOKIE], formToken);
}
