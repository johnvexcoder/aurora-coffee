# Aurora Coffee Co.: member sign-in & rewards

A premium coffee-membership sign-in and rewards home page, built as a portfolio piece and deployed on **Vercel Hobby**.
Aurora Coffee Co. is a **fictional brand**: the name, logo, illustration and copy are all original.

**Stack:** Vercel serverless functions (Node 20+, Web `Request`/`Response`) · server-rendered HTML · hand-written CSS and vanilla JS · **zero npm dependencies**

**Live demo:** https://aurora-coffee-virid.vercel.app

**Demo account:** `member@auroracoffee.com` / `GoldenHour`. The sign-in page also has a **Fill it in** button.

---

## What it shows

### Product & UI
- Split-screen sign-in with a brand story, a drifting aurora gradient, film grain and an SVG latte illustration. There are no stock photos.
- A full design system in one stylesheet (`public/css/aurora.css`): colour and type tokens, Fraunces + Inter, light and dark themes that follow the OS and remember your choice with no flash on load.
- Sign-in details that feel real: inline validation, show/hide password, Caps Lock warning, loading button, a shake on failure, the email kept after a failed try, a countdown of tries left, and passkey and magic-link options.
- A member home page: an animated rewards ring and reward track, a digital member card with a tilt effect, "order again" with a working bag counter, recent visits and personal offers.
- Accessibility: real labels, `aria-invalid` and `aria-describedby` on errors, live regions for alerts and toasts, a skip link, visible focus rings, keyboard-operable menus, and support for `prefers-reduced-motion`.

### Security (real, not decorative)
| Concern | How it's handled |
|---|---|
| Password storage | **scrypt** (memory-hard, from `node:crypto`), compared in constant time. The server only holds the hash. |
| User enumeration | Unknown emails are checked against a decoy hash, so they take as long as a wrong password and get the same message. |
| Sessions | A stateless session cookie signed with HMAC-SHA256 (`SESSION_SECRET`): HttpOnly, SameSite=Lax, Secure over HTTPS, and it expires after 12 hours, or 14 days with "keep me signed in". Edited cookies are rejected. |
| CSRF | A double-submit token in every form (sign-in and sign-out), matched against an HttpOnly, SameSite=Strict cookie, plus `Origin` / `Sec-Fetch-Site` checks |
| Brute force | The account locks after 5 wrong passwords for 15 minutes, even against the right password (see below) |
| XSS | Every value is escaped by a small `html` template tag. A strict Content-Security-Policy allows no inline scripts or styles. |
| Headers | CSP, `X-Frame-Options: DENY`, `nosniff`, Referrer-Policy, Permissions-Policy, and `no-store` on pages |
| Errors | Branded 404 and 500 pages. A stack trace never reaches the browser. |

There are 24 tests in `test/`. They run the real functions with real `Request` objects and a cookie jar that behaves like a browser.

#### About the lockout on serverless
Vercel functions don't share memory. **Without a database**, each function instance keeps its own counter: it works for the demo, but a determined attacker could spread attempts across instances. **To make it exact**, connect a free Upstash Redis database (see step 4 below). `lib/lockout.js` picks it up automatically from the environment variables, so no code changes are needed.

## Run locally

Requires Node 20+. There's nothing to install.

```bash
npm run dev      # http://localhost:3000, mimics Vercel's routing, headers and functions
npm test
```

`vercel dev` also works once the project is linked.

## Deploy to Vercel (Hobby)

Deploys go straight from your machine with the Vercel CLI. No Git integration is needed.

**Every update:**

```bash
git push            # keep GitHub up to date
npm run deploy      # runs the tests, then deploys to production only if they pass
```

**First-time setup on a new machine or account:**

1. Install the CLI and sign in: `npm i -g vercel`, then `vercel login`.
2. Link the folder: `vercel link`. This creates `.vercel/`, which git ignores.
3. Add the session secret. It goes from the generator straight into Vercel and is never printed:
   ```bash
   node -e "process.stdout.write(require('crypto').randomBytes(48).toString('base64url'))" \
     | vercel env add SESSION_SECRET --environment production,preview --sensitive --yes
   ```
   Without it, deployed pages show a clear "missing SESSION_SECRET" message instead of running with a public key.
4. *(Optional, for an exact lockout.)* In the Vercel dashboard, under **Storage → Marketplace**, add **Upstash Redis** (free) and connect it to the project. It adds `KV_REST_API_URL` and `KV_REST_API_TOKEN`, which the lockout picks up on the next deploy.

`.vercelignore` keeps tests, scripts and local files out of the upload.

## Project layout

```
api/                  Vercel functions (one per route)
  login.js            GET: sign-in page · POST: authenticate
  dashboard.js        GET: member home (requires a session)
  logout.js           POST: end the session
lib/
  config.js           demo member, lockout and session settings
  crypto.js           scrypt, HMAC signing, constant-time compare
  session.js          signed session cookie
  csrf.js             double-submit CSRF tokens
  lockout.js          brute-force lockout (memory or Upstash Redis)
  html.js             escaping template tag
  http.js             responses, security headers, error page
  member.js           sample data for the member home
  views/              server-rendered pages
public/               static assets, served by Vercel's CDN
scripts/dev.mjs       local server that reads vercel.json
test/                 node:test suites
vercel.json           routes, clean URLs, security headers
```

## Notes

- A single demo member keeps the project self-contained. A real product would load members from a database. Only `api/login.js` and `lib/config.js` would change.
- Passkeys, magic links, sign-up, ordering and payments are shown in the UI but switched off. They show a short note explaining that.

## Credits

<p>
  Designed &amp; built by <a href="https://johnvexcoder.github.io"><strong>Johnvexcoder</strong></a>
  &nbsp;·&nbsp;
  <a href="https://github.com/johnvexcoder/aurora-coffee"><img src="public/img/credits/github.svg" width="16" height="16" alt="" align="top">&nbsp;Repository</a>
  &nbsp;·&nbsp;
  <a href="https://ko-fi.com/johnvexcoder"><img src="public/img/credits/kofi.svg" width="16" height="16" alt="" align="top">&nbsp;Support on Ko-fi</a>
</p>

If this project helped or inspired you, a coffee on <a href="https://ko-fi.com/johnvexcoder">Ko-fi</a> keeps more of these coming. Thank you!

---

*Portfolio concept. Aurora Coffee Co. is not a real company, and this project is not affiliated with any coffee brand.*
