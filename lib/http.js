import { MissingSecretError } from "./config.js";
import { html } from "./html.js";

const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data:",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "object-src 'none'",
].join("; ");

/** Sent on every page. vercel.json sends the same set for static files. */
export const SECURITY_HEADERS = Object.freeze({
  "Content-Security-Policy": CONTENT_SECURITY_POLICY,
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=()",
});

function baseHeaders(cookies) {
  const headers = new Headers(SECURITY_HEADERS);
  headers.set("Cache-Control", "no-store");
  for (const cookie of cookies) if (cookie) headers.append("Set-Cookie", cookie);
  return headers;
}

export function htmlResponse(body, { status = 200, cookies = [] } = {}) {
  const headers = baseHeaders(cookies);
  headers.set("Content-Type", "text/html; charset=utf-8");
  return new Response("<!DOCTYPE html>\n" + String(body), { status, headers });
}

/** 303 so the browser follows a POST with a GET, which keeps refresh from resubmitting the form. */
export function redirect(location, { status = 303, cookies = [] } = {}) {
  const headers = baseHeaders(cookies);
  headers.set("Location", location);
  return new Response(null, { status, headers });
}

/** Catch-all for a function: a clear message for a missing secret, a calm page for anything else. */
export function serverError(error) {
  const missingSecret = error instanceof MissingSecretError;
  console.error(error);
  const message = missingSecret
    ? "This deployment is missing its SESSION_SECRET environment variable."
    : "Something spilled behind the bar. Please try again in a moment.";
  return htmlResponse(
    html`<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
      <title>Error · Aurora Coffee Co.</title><link rel="stylesheet" href="/css/aurora.css"><script src="/js/theme-init.js"></script></head>
      <body><main class="error-page"><div><p class="error-page__code">500</p>
      <h1 class="error-page__title">${message}</h1>
      <p class="error-page__text">${missingSecret ? "Add it under Project → Settings → Environment Variables, then redeploy." : "Your account and Lumens are safe."}</p>
      <a class="btn btn--primary" href="/login">Back to Aurora</a></div></main></body></html>`,
    { status: 500 }
  );
}

/** Wrap a handler so any thrown error becomes a branded 500 page instead of a stack trace. */
export function guarded(handler) {
  return async (request) => {
    try {
      return await handler(request);
    } catch (error) {
      return serverError(error);
    }
  };
}
