import { html, raw } from "../html.js";

const FONTS = "https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..600;1,9..144,400&family=Inter:wght@400;500;600;700&display=swap";

export function head({ title, description }) {
  return html`<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  ${description ? html`<meta name="description" content="${description}">` : ""}
  <meta name="theme-color" content="#0f3d2e">
  <meta property="og:title" content="Aurora Coffee Co. · Members">
  <meta property="og:description" content="A premium coffee membership sign-in and rewards experience. Portfolio concept.">
  <meta name="robots" content="noindex">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="${FONTS}">
  <link rel="stylesheet" href="/css/aurora.css">
  <script src="/js/theme-init.js"></script>
  <script src="/js/app.js" defer></script>
</head>`;
}

export function brand(href) {
  return html`<a class="brand" href="${href}">
    <img class="brand__mark" src="/img/aurora-mark.svg" alt="" width="38" height="38">
    <span class="brand__name">Aurora<small>Coffee Co.</small></span>
  </a>`;
}

export const themeToggle = html`<button class="icon-btn theme-toggle" type="button" aria-label="Switch theme">
  <svg class="icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z"/></svg>
  <svg class="icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
</button>`;

const svg = (body, { stroke = "1.8", fill = "none" } = {}) =>
  raw(`<svg viewBox="0 0 24 24" fill="${fill}" stroke="${fill === "none" ? "currentColor" : "none"}" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`);

export const icons = {
  star: svg('<path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/>'),
  starSolid: svg('<path d="M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.2l-6.1 3.4 1.4-6.8L2.2 9.1l6.9-.8z"/>', { fill: "currentColor" }),
  clock: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  gift: svg('<path d="M20 12v9H4v-9M2 7h20v5H2zM12 21V7M12 7H7.5a2.5 2.5 0 010-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 000-5C13 2 12 7 12 7z"/>'),
  alert: svg('<circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16.5v.01"/>', { stroke: "2" }),
  lock: svg('<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/>', { stroke: "2" }),
  check: svg('<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.5 2.5L16 9.5"/>', { stroke: "2" }),
  mail: svg('<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 7l8.5 6 8.5-6"/>'),
  key: svg('<rect x="4" y="11" width="16" height="10" rx="2.5"/><path d="M8 11V7.5a4 4 0 018 0V11"/>'),
  eye: svg('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
  eyeOff: svg('<path d="M3 3l18 18M10.6 5.1A10 10 0 0112 5c6.4 0 10 7 10 7a17 17 0 01-3.2 4.1M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7c1.7 0 3.2-.5 4.5-1.2M9.9 9.9a3 3 0 004.2 4.2"/>'),
  caps: svg('<path d="M12 4l8 8h-4v4H8v-4H4zM8 20h8"/>', { stroke: "2" }),
  passkey: svg('<circle cx="8" cy="8" r="4"/><path d="M2 21v-1a6 6 0 0110.3-4.2M16 12a3 3 0 110 6 3 3 0 010-6zM18.1 17.1L21 20l-1.5 1.5M19.5 18.5l1 1"/>'),
  send: svg('<path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/>'),
  shield: svg('<path d="M12 2l8 4v6c0 5-3.4 8.7-8 10-4.6-1.3-8-5-8-10V6z"/><path d="M9 12l2 2 4-4"/>', { stroke: "2" }),
  bag: svg('<path d="M5 8h14l-1.2 12.1a2 2 0 01-2 1.9H8.2a2 2 0 01-2-1.9z"/><path d="M9 8V6.5a3 3 0 016 0V8"/>'),
  user: svg('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0116 0"/>'),
  history: svg('<path d="M3 12a9 9 0 109-9 9.7 9.7 0 00-6.7 2.8L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>'),
  signOut: svg('<path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/>'),
  pin: svg('<path d="M12 21s-7-6.2-7-11.5a7 7 0 0114 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),
  plus: svg('<path d="M12 5v14M5 12h14"/>', { stroke: "2.2" }),
};

export const money = (n) => `$${Number(n).toFixed(2)}`;

export const CREDITS = Object.freeze({
  portfolio: "https://johnvexcoder.github.io",
  repository: "https://github.com/johnvexcoder/aurora-coffee",
  kofi: "https://ko-fi.com/johnvexcoder",
});

const githubMark = raw('<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0016 8c0-4.42-3.58-8-8-8z"/></svg>');

// Ko-fi cup: one colour (inherits text colour); the heart and handle are cut out.
const kofiCup = raw('<svg viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd" aria-hidden="true"><path d="M5 5h12a1 1 0 011 1v1h1.5a3.5 3.5 0 010 7H18v.5A3.5 3.5 0 0114.5 18h-7A3.5 3.5 0 014 14.5V6a1 1 0 011-1zm13 4v3h1.5a1.5 1.5 0 000-3H18zm-7 5.6l-2.7-2.5a1.7 1.7 0 012.35-2.45l.35.35.35-.35a1.7 1.7 0 012.35 2.45z"/></svg>');

/** Who made it: portfolio, source code and Ko-fi, all as text links. */
export function credits(variant = "") {
  const ext = 'target="_blank" rel="noopener noreferrer"';
  return html`<p class="credits${variant ? ` credits--${variant}` : ""}">
    <span>Designed &amp; built by <a href="${CREDITS.portfolio}" ${raw(ext)}>Johnvexcoder</a></span>
    <span class="credits__sep" aria-hidden="true">·</span>
    <a class="credits__repo" href="${CREDITS.repository}" ${raw(ext)}>${githubMark}Repository</a>
    <span class="credits__sep" aria-hidden="true">·</span>
    <a class="credits__kofi" href="${CREDITS.kofi}" ${raw(ext)}>${kofiCup}Support on Ko-fi</a>
  </p>`;
}
