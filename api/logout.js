import { CSRF_FIELD, verifyCsrf } from "../lib/csrf.js";
import { guarded, redirect } from "../lib/http.js";
import { clearSessionCookie } from "../lib/session.js";

/** Sign-out is a POST with a CSRF token, so another site can't sign you out with a link or image. */
export const POST = guarded(async (request) => {
  const form = await request.formData();
  if (!verifyCsrf(request, form.get(CSRF_FIELD))) {
    return redirect("/dashboard");
  }
  return redirect("/login?logout", { cookies: [clearSessionCookie(request)] });
});
