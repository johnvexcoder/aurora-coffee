import { DEMO_MEMBER, LOCKOUT } from "../lib/config.js";
import { clearCookie, isSecure, parseCookies, serializeCookie } from "../lib/cookies.js";
import { verifyAgainstDecoy, verifyPassword } from "../lib/crypto.js";
import { CSRF_FIELD, issueCsrf, verifyCsrf } from "../lib/csrf.js";
import { guarded, htmlResponse, redirect } from "../lib/http.js";
import { lockout } from "../lib/lockout.js";
import { createSessionCookie, readSession } from "../lib/session.js";
import { renderLogin } from "../lib/views/login.js";

/** Remembers the email typed in a failed attempt for one page view, so the form can keep it. */
const LAST_EMAIL_COOKIE = "aurora_last_email";
const STATUSES = ["error", "locked", "expired", "logout"];
const demo = { email: DEMO_MEMBER.email, passwordHint: DEMO_MEMBER.passwordHint };

async function page(request, { status = null, httpStatus = 200, csrf = issueCsrf(request) } = {}) {
  const cookies = [];
  const lastEmail = parseCookies(request)[LAST_EMAIL_COOKIE] || "";
  if (lastEmail) cookies.push(clearCookie(LAST_EMAIL_COOKIE, { secure: isSecure(request) }));

  let attemptsLeft;
  let lockMinutes;
  if (lastEmail) {
    const lockedFor = await lockout.lockSecondsLeft(lastEmail);
    if (lockedFor > 0) {
      status = "locked";
      lockMinutes = Math.max(1, Math.ceil(lockedFor / 60));
    } else if (status === "error") {
      attemptsLeft = await lockout.attemptsRemaining(lastEmail);
    }
  }
  if (status === "locked" && !lockMinutes) lockMinutes = Math.ceil(LOCKOUT.lockSeconds / 60);

  if (csrf.cookie) cookies.push(csrf.cookie);

  return htmlResponse(
    renderLogin({ csrfToken: csrf.token, status, attemptsLeft, lockMinutes, lastEmail, demo }),
    { status: httpStatus, cookies }
  );
}

export const GET = guarded(async (request) => {
  if (readSession(request)) return redirect("/dashboard", { status: 302 });
  const params = new URL(request.url).searchParams;
  const status = STATUSES.find((s) => params.has(s)) ?? null;
  return page(request, { status });
});

export const POST = guarded(async (request) => {
  const form = await request.formData();
  const email = String(form.get("username") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const remember = form.get("remember-me") === "on";

  if (!verifyCsrf(request, form.get(CSRF_FIELD))) {
    // A fresh token comes with the re-rendered form, so trying again just works.
    return page(request, { status: "expired", httpStatus: 403, csrf: issueCsrf(request, { rotate: true }) });
  }

  const secure = isSecure(request);
  const keepEmail = serializeCookie(LAST_EMAIL_COOKIE, email.slice(0, 254), { maxAge: 300, secure });

  // Locked accounts are refused before the password is even checked.
  if (email && (await lockout.lockSecondsLeft(email)) > 0) {
    return redirect("/login?locked", { cookies: [keepEmail] });
  }

  const isMember = email === DEMO_MEMBER.email;
  const valid = isMember
    ? await verifyPassword(password, DEMO_MEMBER.passwordHash)
    : await verifyAgainstDecoy(password); // same cost, so timing doesn't reveal which emails exist

  if (!valid) {
    if (email) await lockout.recordFailure(email);
    return redirect("/login?error", { cookies: [keepEmail] });
  }

  await lockout.recordSuccess(email);
  return redirect("/dashboard", {
    cookies: [
      createSessionCookie(request, DEMO_MEMBER, { remember }),
      issueCsrf(request, { rotate: true }).cookie, // new token for the signed-in session
      clearCookie(LAST_EMAIL_COOKIE, { secure }),
    ],
  });
});

/** Same status and headers as GET, without the body, for link previews and uptime checks. */
export const HEAD = async (request) => {
  const res = await GET(request);
  return new Response(null, { status: res.status, headers: res.headers });
};
