import { CSRF_FIELD } from "../csrf.js";
import { html } from "../html.js";
import { brand, credits, head, icons, themeToggle } from "./shared.js";

function statusAlert({ status, attemptsLeft, lockMinutes }) {
  switch (status) {
    case "error":
      return html`<div class="alert alert--danger" role="alert">${icons.alert}
        <div><strong>That email and password don't match.</strong>
        ${attemptsLeft > 0
          ? (attemptsLeft === 1 ? "One more try before the account locks for a while." : `${attemptsLeft} tries left before the account locks for a while.`)
          : "Check them and try again."}</div></div>`;
    case "locked":
      return html`<div class="alert alert--warn" role="alert">${icons.lock}
        <div><strong>This account is locked for now.</strong>
        Too many attempts. To protect it, sign-in reopens in about ${lockMinutes} ${lockMinutes === 1 ? "minute" : "minutes"}.</div></div>`;
    case "expired":
      return html`<div class="alert alert--warn" role="alert">${icons.alert}
        <div><strong>This page had been open a while.</strong>For your security, please sign in again.</div></div>`;
    case "logout":
      return html`<div class="alert alert--success" role="status">${icons.check}
        <div><strong>You're signed out.</strong>See you at the bar soon.</div></div>`;
    default:
      return "";
  }
}

const latte = html`<svg class="latte" viewBox="0 0 400 400" aria-hidden="true">
  <defs>
    <radialGradient id="saucer" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="#fbf8f2"/><stop offset="1" stop-color="#ddd3c2"/></radialGradient>
    <radialGradient id="coffee" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#c98d55"/><stop offset=".6" stop-color="#8c5a2f"/><stop offset="1" stop-color="#4e2d15"/></radialGradient>
  </defs>
  <circle cx="200" cy="200" r="192" fill="url(#saucer)"/>
  <circle cx="200" cy="200" r="158" fill="none" stroke="#cfc3ae" stroke-width="1.5" opacity=".7"/>
  <rect x="318" y="178" width="74" height="44" rx="22" fill="#f4eee3"/>
  <circle cx="200" cy="200" r="138" fill="#fbf8f2"/>
  <circle cx="200" cy="200" r="138" fill="none" stroke="#e2d8c6" stroke-width="2"/>
  <circle cx="200" cy="200" r="120" fill="url(#coffee)"/>
  <g class="latte__art" fill="#f6e7cf">
    <ellipse cx="200" cy="112" rx="15" ry="8" opacity=".95"/>
    <ellipse cx="200" cy="132" rx="27" ry="12" opacity=".95"/>
    <path d="M200 286c-70-46-82-104-48-128 20-14 40-4 48 12 8-16 28-26 48-12 34 24 22 82-48 128z"/>
    <path d="M200 100v192" stroke="#8c5a2f" stroke-width="3" stroke-linecap="round" opacity=".55"/>
  </g>
</svg>`;

/**
 * @param {object} view
 * @param {string} view.csrfToken
 * @param {"error"|"locked"|"expired"|"logout"|null} view.status
 * @param {number} [view.attemptsLeft]
 * @param {number} [view.lockMinutes]
 * @param {string} [view.lastEmail]  kept after a failed attempt; the password never is
 * @param {{email: string, passwordHint: string}} view.demo
 */
export function renderLogin(view) {
  const failed = view.status === "error" || view.status === "locked";
  return html`<html lang="en">
${head({ title: "Sign in · Aurora Coffee Co.", description: "Sign in to Aurora Coffee Co. to earn Lumens, order ahead and keep your favourite drinks close." })}
<body>
  <a class="skip-link" href="#signin">Skip to sign in</a>

  <div class="auth">
    <aside class="auth-hero" aria-label="About Aurora Coffee Co.">
      <div class="auth-hero__top rise">${brand("/login")}</div>

      <div class="auth-hero__body">
        <span class="eyebrow rise rise-1">Members' lounge</span>
        <p class="auth-hero__title rise rise-2">Your ritual, <em>beautifully</em> kept.</p>
        <p class="auth-hero__lede rise rise-3">Small-lot coffee roasted at first light. Sign in to collect Lumens on every cup, order ahead and skip the line.</p>
        <ul class="perks rise rise-4">
          <li><span class="perks__icon">${icons.star}</span>Earn 2 Lumens for every dollar, on every visit</li>
          <li><span class="perks__icon">${icons.clock}</span>Order ahead and pick up in under four minutes</li>
          <li><span class="perks__icon">${icons.gift}</span>A handcrafted drink on us for your birthday</li>
        </ul>
      </div>

      <div class="member-chip" aria-hidden="true">
        <svg class="member-chip__ring" viewBox="0 0 44 44">
          <circle cx="22" cy="22" r="18" fill="none" stroke="rgba(235,213,166,.15)" stroke-width="4"/>
          <circle cx="22" cy="22" r="18" fill="none" stroke="#ebd5a6" stroke-width="4" stroke-linecap="round" stroke-dasharray="113.1" stroke-dashoffset="31" transform="rotate(-90 22 22)"/>
        </svg>
        <div>
          <div class="member-chip__label">Golden Hour</div>
          <div class="member-chip__value">182<span>Lumens</span></div>
        </div>
      </div>

      ${latte}

      <div class="auth-hero__foot">
        <span>Roasted in small lots since 2014</span>
        <span>Portfolio concept · fictional brand</span>
      </div>
    </aside>

    <main class="auth-main" id="signin">
      <div class="auth-main__top">
        ${brand("/login")}
        <span class="auth-main__join">New to Aurora? <a href="#" data-toast="Membership sign-up isn't open in this showcase.">Join free</a></span>
        ${themeToggle}
      </div>

      <div class="auth-form-wrap">
        <h1 class="auth-title rise rise-1">Welcome back</h1>
        <p class="auth-sub rise rise-2">Sign in to your Aurora account to continue.</p>

        ${statusAlert(view)}

        <form class="auth-form rise rise-3" action="/login" method="post" novalidate data-failed="${failed}">
          <input type="hidden" name="${CSRF_FIELD}" value="${view.csrfToken}">

          <div class="field">
            <label class="field__label" for="username">Email address</label>
            <div class="field__control">
              <span class="field__icon">${icons.mail}</span>
              <input class="field__input" id="username" name="username" type="email"
                     autocomplete="username" inputmode="email" autocapitalize="none" spellcheck="false"
                     placeholder="you@example.com" required aria-describedby="username-error"
                     value="${view.lastEmail || ""}">
            </div>
            <p class="field__error" id="username-error">Enter the email you joined with, like name@example.com.</p>
          </div>

          <div class="field">
            <div class="field__row">
              <label class="field__label" for="password">Password</label>
              <a class="field__link" href="#" data-toast="We'd email you a reset link. It's switched off in this showcase.">Forgot password?</a>
            </div>
            <div class="field__control">
              <span class="field__icon">${icons.key}</span>
              <input class="field__input field__input--password" id="password" name="password" type="password"
                     autocomplete="current-password" placeholder="Your password" required
                     aria-describedby="password-error caps-hint">
              <button class="reveal-btn" type="button" aria-pressed="false" aria-label="Show password" aria-controls="password">
                <span class="icon-eye">${icons.eye}</span><span class="icon-eye-off">${icons.eyeOff}</span>
              </button>
            </div>
            <p class="field__error" id="password-error">Enter your password.</p>
            <p class="caps-hint" id="caps-hint" hidden>${icons.caps} Caps Lock is on</p>
          </div>

          <div class="auth-form__options">
            <label class="check"><input type="checkbox" name="remember-me" value="on"> Keep me signed in for 14 days</label>
          </div>

          <button class="btn btn--primary btn--block" type="submit">
            <span class="btn__label">Sign in</span>
            <span class="btn__spinner" aria-hidden="true"></span>
          </button>
        </form>

        <div class="divider rise rise-4">or</div>

        <div class="alt-auth rise rise-4">
          <button class="btn btn--ghost" type="button" data-toast="Passkeys would open your device's prompt here. Disabled in this showcase.">${icons.passkey} Use a passkey</button>
          <button class="btn btn--ghost" type="button" data-toast="We'd email you a one-time sign-in link. Disabled in this showcase.">${icons.send} Email me a link</button>
        </div>

        <div class="demo-card rise rise-5">
          <div>
            <div class="demo-card__label">Portfolio demo account</div>
            <div class="demo-card__creds">${view.demo.email}<br>${view.demo.passwordHint}</div>
          </div>
          <button class="btn btn--ghost btn--sm demo-fill" type="button"
                  data-email="${view.demo.email}" data-password="${view.demo.passwordHint}">Fill it in</button>
        </div>

        <p class="auth-legal">
          By signing in you agree to our <a href="#" data-toast="A fictional brand has fictional terms.">Terms</a>
          and <a href="#" data-toast="Nothing you type here is stored. Only a signed session cookie is set.">Privacy Policy</a>.
        </p>
        <p class="security-note">${icons.shield} scrypt-hashed passwords · CSRF tokens · lockout after 5 tries</p>
        ${credits("auth")}
      </div>
    </main>
  </div>

  <div class="toasts" aria-live="polite" aria-atomic="false"></div>
</body>
</html>`;
}
