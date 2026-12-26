import { CSRF_FIELD } from "../csrf.js";
import { html } from "../html.js";
import { brand, head, icons, money, themeToggle } from "./shared.js";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/**
 * @param {object} view
 * @param {ReturnType<import("../member.js").dashboardFor>} view.member
 * @param {string} view.csrfToken  for the sign-out form
 */
export function renderDashboard({ member: m, csrfToken }) {
  return html`<html lang="en">
${head({ title: "Home · Aurora Coffee Co." })}
<body>
  <a class="skip-link" href="#main">Skip to content</a>

  <header class="app-header">
    <div class="app-header__inner">
      ${brand("/dashboard")}

      <nav class="app-nav" aria-label="Main">
        <a href="/dashboard" aria-current="page">Home</a>
        <a href="#" data-toast="The full menu isn't part of this showcase.">Menu</a>
        <a href="#rewards">Rewards</a>
        <a href="#" data-toast="Gift cards aren't part of this showcase.">Gift cards</a>
      </nav>

      <div class="app-header__actions">
        ${themeToggle}
        <button class="icon-btn bag-btn" type="button" aria-label="Your bag, 0 items" data-toast="Checkout isn't part of this showcase.">
          ${icons.bag}<span class="bag-btn__count" aria-hidden="true">0</span>
        </button>

        <div class="account">
          <button class="avatar-btn" type="button" aria-haspopup="true" aria-expanded="false" aria-controls="account-menu">
            <span class="avatar">${m.initial}</span>
            <span class="avatar-btn__name">${m.displayName}</span>
          </button>
          <div class="account__menu" id="account-menu">
            <div class="account__who"><strong>${m.displayName}</strong><span>${m.email}</span></div>
            <a class="menu-item" href="#" data-toast="Account settings aren't part of this showcase.">${icons.user} Account &amp; security</a>
            <a class="menu-item" href="#" data-toast="Order history would open here.">${icons.history} Order history</a>
            <form action="/logout" method="post">
              <input type="hidden" name="${CSRF_FIELD}" value="${csrfToken}">
              <button class="menu-item menu-item--danger" type="submit">${icons.signOut} Sign out</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  </header>

  <main class="app-main" id="main">
    <section class="greeting rise">
      <div>
        <h1 class="greeting__title"><span data-greeting>Welcome back</span>, <em>${m.displayName}</em>.</h1>
        <p class="greeting__sub">You're <strong>${m.lumensToNext} Lumens</strong> away from ${m.nextReward.name.toLowerCase()}.</p>
      </div>
      <div class="greeting__actions">
        <a class="btn btn--primary" href="#" data-toast="Ordering isn't part of this showcase.">Start an order</a>
        <a class="btn btn--ghost" href="#" data-toast="Your card's barcode would open full screen here.">Scan to pay</a>
      </div>
    </section>

    <div class="dash-grid">
      <section class="panel rewards span-7 rise rise-1" id="rewards" aria-labelledby="rewards-title">
        <div class="panel__head">
          <h2 class="panel__title" id="rewards-title">Your rewards</h2>
          <span class="tier-badge">${icons.starSolid} ${m.tier} member</span>
        </div>

        <div class="rewards__body">
          <div class="ring" role="img" aria-label="${m.lumens} Lumens. ${m.lumensToNext} more until your next reward.">
            <svg viewBox="0 0 120 120" aria-hidden="true">
              <defs><linearGradient id="ringGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3e6c8"/><stop offset="1" stop-color="#c9a15e"/></linearGradient></defs>
              <circle class="ring__track" cx="60" cy="60" r="52"/>
              <circle class="ring__value" cx="60" cy="60" r="52" data-progress="${m.nextProgress.toFixed(4)}"/>
            </svg>
            <div class="ring__center">
              <span class="ring__num" data-count="${m.lumens}">${m.lumens}</span>
              <span class="ring__unit">Lumens</span>
            </div>
          </div>
          <p class="rewards__next">
            <strong>${m.lumensToNext} to go</strong> until your next reward
            <span class="rewards__next-name">${m.nextReward.name}</span>
          </p>
        </div>

        <div class="track">
          <div class="track__bar"><div class="track__fill" data-progress="${m.trackProgress.toFixed(4)}"></div></div>
          <ol class="track__stops">
            ${m.rewards.map((r) => html`<li class="track__stop${m.lumens >= r.cost ? " is-earned" : ""}"><b>${r.cost}</b><span>${r.name}</span></li>`)}
          </ol>
        </div>
      </section>

      <section class="panel card-panel span-5 rise rise-2" aria-labelledby="card-title">
        <h2 class="visually-hidden" id="card-title">Your Aurora card</h2>
        <div class="aurora-card">
          <div class="aurora-card__top">
            <span class="aurora-card__brand"><img src="/img/aurora-mark.svg" alt="" width="30" height="30">Aurora</span>
            <span class="aurora-card__chip">Member</span>
          </div>
          <div>
            <div class="aurora-card__label">Card balance</div>
            <div class="aurora-card__balance" data-prefix="$" data-count="${m.cardBalance.toFixed(2)}">${money(m.cardBalance)}</div>
          </div>
          <div class="aurora-card__bottom">
            <span class="aurora-card__number">•••• ${m.cardLastFour}</span>
            <span class="barcode" aria-hidden="true"></span>
          </div>
        </div>
        <div>
          <div class="card-panel__actions">
            <button class="btn btn--primary btn--sm" type="button" data-toast="Adding money uses a payment provider, so it's off in this showcase.">Add money</button>
            <button class="btn btn--ghost btn--sm" type="button" data-toast="Your barcode would open full screen for the barista.">Show barcode</button>
          </div>
          <p class="store-line">
            ${icons.pin}
            <span>Your café: <strong>${m.homeStore}</strong></span>
            <span class="status-dot" aria-hidden="true"></span>
            <span>${m.homeStoreHours}</span>
          </p>
        </div>
      </section>

      <section class="panel span-7 rise rise-3" aria-labelledby="favs-title">
        <div class="panel__head">
          <h2 class="panel__title" id="favs-title">Order again</h2>
          <a class="panel__link" href="#" data-toast="The full menu isn't part of this showcase.">See full menu</a>
        </div>
        <div class="drinks">
          ${m.favorites.map((d) => html`<article class="drink">
            <span class="drink__cup drink__cup--${d.tone}" aria-hidden="true"></span>
            <div class="drink__body">
              <h3 class="drink__name">${d.name}</h3>
              <p class="drink__notes">${d.notes}</p>
              <p class="drink__price">${money(d.price)}</p>
            </div>
            <button class="add-btn" type="button" data-name="${d.name}" aria-label="Add ${d.name} to bag">${icons.plus}</button>
          </article>`)}
        </div>
      </section>

      <section class="panel span-5 rise rise-4" aria-labelledby="activity-title">
        <div class="panel__head">
          <h2 class="panel__title" id="activity-title">Recent visits</h2>
          <a class="panel__link" href="#" data-toast="Order history would open here.">View all</a>
        </div>
        <ul class="activity">
          ${m.recentOrders.map((o) => html`<li>
            <span class="activity__date"><b>${o.date.getUTCDate()}</b><span>${MONTHS[o.date.getUTCMonth()]}</span></span>
            <div class="activity__body">
              <p class="activity__items">${o.items}</p>
              <p class="activity__store">${o.store}</p>
            </div>
            <div class="activity__meta">
              <p class="activity__total">${money(o.total)}</p>
              <p class="activity__earned">+${o.lumens} Lumens</p>
            </div>
          </li>`)}
        </ul>
      </section>

      <section class="panel span-12 rise rise-5" aria-labelledby="offers-title">
        <div class="panel__head"><h2 class="panel__title" id="offers-title">Picked for you</h2></div>
        <div class="offers">
          ${m.offers.map((o) => html`<article class="offer">
            <span class="offer__tag">${o.tag}</span>
            <h3 class="offer__title">${o.title}</h3>
            <p class="offer__detail">${o.detail}</p>
            <div class="offer__foot">
              <span class="offer__expires">${o.expires}</span>
              <button class="btn btn--ghost btn--sm" type="button" data-toast="Offer added. It applies at checkout.">Add to card</button>
            </div>
          </article>`)}
        </div>
      </section>
    </div>
  </main>

  <footer class="app-footer">
    <span>© 2026 Aurora Coffee Co.</span>
    <span>Portfolio concept · fictional brand · serverless on Vercel</span>
  </footer>

  <div class="toasts" aria-live="polite" aria-atomic="false"></div>
</body>
</html>`;
}
