import { issueCsrf } from "../lib/csrf.js";
import { guarded, htmlResponse, redirect } from "../lib/http.js";
import { dashboardFor } from "../lib/member.js";
import { readSession } from "../lib/session.js";
import { renderDashboard } from "../lib/views/dashboard.js";

export const GET = guarded(async (request) => {
  const session = readSession(request);
  if (!session) return redirect("/login", { status: 302 });

  const csrf = issueCsrf(request);
  return htmlResponse(renderDashboard({ member: dashboardFor(session), csrfToken: csrf.token }), {
    cookies: [csrf.cookie],
  });
});

/** Same status and headers as GET, without the body, for link previews and uptime checks. */
export const HEAD = async (request) => {
  const res = await GET(request);
  return new Response(null, { status: res.status, headers: res.headers });
};
