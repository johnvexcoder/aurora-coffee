import assert from "node:assert/strict";
import { beforeEach, describe, test } from "node:test";

import * as dashboard from "../api/dashboard.js";
import * as login from "../api/login.js";
import * as logout from "../api/logout.js";
import { DEMO_MEMBER } from "../lib/config.js";
import { lockout } from "../lib/lockout.js";
import { Browser, csrfFrom } from "./helpers.mjs";

const EMAIL = DEMO_MEMBER.email;
const PASSWORD = DEMO_MEMBER.passwordHint;

async function openSignIn(browser) {
  const res = await browser.request(login.GET, "/login");
  return csrfFrom(await res.text());
}

async function signIn(browser, { email = EMAIL, password = PASSWORD, remember = false } = {}) {
  const _csrf = await openSignIn(browser);
  const form = { _csrf, username: email, password };
  if (remember) form["remember-me"] = "on";
  return browser.request(login.POST, "/login", { method: "POST", form });
}

beforeEach(() => lockout.store.reset());

describe("sign-in page", () => {
  test("renders with a CSRF token and a matching HttpOnly, SameSite=Strict cookie", async () => {
    const b = new Browser();
    const res = await b.request(login.GET, "/login");
    const page = await res.text();
    assert.equal(res.status, 200);
    assert.match(page, /Welcome back/);
    const token = csrfFrom(page);
    assert.ok(token);
    assert.equal(b.cookie("aurora_csrf"), token);
    const header = b.lastSetCookies.find((c) => c.startsWith("aurora_csrf="));
    assert.match(header, /HttpOnly/);
    assert.match(header, /SameSite=Strict/);
    assert.match(header, /Secure/);
  });

  test("sends security headers and is never cached", async () => {
    const res = await new Browser().request(login.GET, "/login");
    assert.match(res.headers.get("content-security-policy"), /frame-ancestors 'none'/);
    assert.equal(res.headers.get("x-frame-options"), "DENY");
    assert.equal(res.headers.get("x-content-type-options"), "nosniff");
    assert.equal(res.headers.get("cache-control"), "no-store");
  });
});

describe("signing in", () => {
  test("the right password starts a session and lands on the member home", async () => {
    const b = new Browser();
    const res = await signIn(b);
    assert.equal(res.status, 303);
    assert.equal(res.headers.get("location"), "/dashboard");
    const session = b.lastSetCookies.find((c) => c.startsWith("aurora_session="));
    assert.match(session, /HttpOnly/);
    assert.doesNotMatch(session, /Max-Age/, "without 'keep me signed in' it is a browser-session cookie");

    const home = await b.request(dashboard.GET, "/dashboard");
    assert.equal(home.status, 200);
    const page = await home.text();
    assert.match(page, /Your rewards/);
    assert.match(page, /Avery/);
  });

  test("'keep me signed in' makes the cookie last 14 days", async () => {
    const b = new Browser();
    await signIn(b, { remember: true });
    const session = b.lastSetCookies.find((c) => c.startsWith("aurora_session="));
    assert.match(session, /Max-Age=1209600/);
  });

  test("email is matched case-insensitively and trimmed", async () => {
    const res = await signIn(new Browser(), { email: "  Member@AuroraCoffee.com " });
    assert.equal(res.headers.get("location"), "/dashboard");
  });

  test("a wrong password is refused, keeps the email and counts down", async () => {
    const b = new Browser();
    const res = await signIn(b, { password: "not-it" });
    assert.equal(res.status, 303);
    assert.equal(res.headers.get("location"), "/login?error");
    assert.equal(b.cookie("aurora_session"), undefined);

    const page = await (await b.request(login.GET, "/login?error")).text();
    assert.match(page, /don't match/);
    assert.match(page, /4 tries left/);
    assert.match(page, new RegExp(`value="${EMAIL}"`));
    assert.doesNotMatch(page, /not-it/, "the password is never echoed back");
  });

  test("an unknown email gets the same answer as a wrong password", async () => {
    const res = await signIn(new Browser(), { email: "nobody@example.com" });
    assert.equal(res.headers.get("location"), "/login?error");
  });

  test("five wrong passwords lock the account, even against the right one", async () => {
    const b = new Browser();
    for (let i = 0; i < 5; i++) {
      const res = await signIn(b, { password: `wrong-${i}` });
      assert.equal(res.headers.get("location"), "/login?error");
    }
    const res = await signIn(b);
    assert.equal(res.headers.get("location"), "/login?locked");
    assert.equal(b.cookie("aurora_session"), undefined);

    const page = await (await b.request(login.GET, "/login?locked")).text();
    assert.match(page, /locked for now/);
    assert.match(page, /about 15 minutes/);
  });

  test("a signed-in member visiting the sign-in page goes straight home", async () => {
    const b = new Browser();
    await signIn(b);
    const res = await b.request(login.GET, "/login");
    assert.equal(res.headers.get("location"), "/dashboard");
  });
});

describe("CSRF protection", () => {
  test("a sign-in without the token is refused", async () => {
    const b = new Browser();
    await openSignIn(b);
    const res = await b.request(login.POST, "/login", { method: "POST", form: { username: EMAIL, password: PASSWORD } });
    assert.equal(res.status, 403);
    assert.equal(b.cookie("aurora_session"), undefined);
    assert.match(await res.text(), /please sign in again/);
  });

  test("after a refused attempt, the fresh form works", async () => {
    const b = new Browser();
    await openSignIn(b);
    const refused = await b.request(login.POST, "/login", { method: "POST", form: { _csrf: "forged", username: EMAIL, password: PASSWORD } });
    const _csrf = csrfFrom(await refused.text());
    const res = await b.request(login.POST, "/login", { method: "POST", form: { _csrf, username: EMAIL, password: PASSWORD } });
    assert.equal(res.headers.get("location"), "/dashboard");
  });

  test("a form posted from another site is refused even with a valid token", async () => {
    const b = new Browser();
    const _csrf = await openSignIn(b);
    const res = await b.request(login.POST, "/login", {
      method: "POST",
      form: { _csrf, username: EMAIL, password: PASSWORD },
      origin: "https://evil.example",
      site: "cross-site",
    });
    assert.equal(res.status, 403);
  });
});

describe("member home and sign-out", () => {
  test("the member home requires a session", async () => {
    const res = await new Browser().request(dashboard.GET, "/dashboard");
    assert.equal(res.status, 302);
    assert.equal(res.headers.get("location"), "/login");
  });

  test("an edited session cookie is rejected", async () => {
    const b = new Browser();
    await signIn(b);
    const [payload, sig] = b.cookie("aurora_session").split(".");
    const forged = Buffer.from(JSON.stringify({ sub: "admin@auroracoffee.com", name: "Admin", exp: 9999999999 })).toString("base64url");
    b.jar.set("aurora_session", `${forged}.${sig}`);
    assert.equal((await b.request(dashboard.GET, "/dashboard")).status, 302);
    b.jar.set("aurora_session", `${payload}.${sig.slice(0, -2)}xx`);
    assert.equal((await b.request(dashboard.GET, "/dashboard")).status, 302);
  });

  test("sign-out needs the CSRF token, then ends the session", async () => {
    const b = new Browser();
    await signIn(b);
    const home = await (await b.request(dashboard.GET, "/dashboard")).text();

    const refused = await b.request(logout.POST, "/logout", { method: "POST", form: { _csrf: "nope" } });
    assert.equal(refused.headers.get("location"), "/dashboard");
    assert.ok(b.cookie("aurora_session"), "still signed in");

    const res = await b.request(logout.POST, "/logout", { method: "POST", form: { _csrf: csrfFrom(home) } });
    assert.equal(res.headers.get("location"), "/login?logout");
    assert.equal(b.cookie("aurora_session"), undefined);
    assert.equal((await b.request(dashboard.GET, "/dashboard")).status, 302);
  });
});

describe("HEAD requests", () => {
  test("return the GET status and headers with no body", async () => {
    const res = await new Browser().request(login.HEAD, "/login", { method: "HEAD" });
    assert.equal(res.status, 200);
    assert.match(res.headers.get("content-type"), /text\/html/);
    assert.equal(await res.text(), "");
  });
});
