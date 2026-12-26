/* Aurora Coffee Co. — progressive enhancement. Every page works without this file. */
(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Toasts ---------- */
  const toastRegion = $(".toasts");
  const toastIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/></svg>';

  function toast(message) {
    if (!toastRegion) return;
    const el = document.createElement("div");
    el.className = "toast";
    el.innerHTML = toastIcon;
    el.append(document.createTextNode(message));
    toastRegion.append(el);
    setTimeout(() => {
      if (reducedMotion) { el.remove(); return; }
      el.classList.add("is-leaving");
      el.addEventListener("animationend", () => el.remove(), { once: true });
    }, 3200);
  }

  $$("[data-toast]").forEach((el) =>
    el.addEventListener("click", (event) => {
      event.preventDefault();
      toast(el.dataset.toast);
    })
  );

  /* ---------- Theme ---------- */
  $$(".theme-toggle").forEach((btn) => {
    const sync = () => {
      const dark = document.documentElement.dataset.theme === "dark";
      btn.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
    };
    sync();
    btn.addEventListener("click", () => {
      const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem("aurora-theme", next); } catch (e) { /* private mode */ }
      sync();
    });
  });

  /* ---------- Sign-in form ---------- */
  const form = $(".auth-form");
  if (form) {
    const email = $("#username", form);
    const password = $("#password", form);
    const submit = $("button[type=submit]", form);
    const capsHint = $(".caps-hint", form);
    const reveal = $(".reveal-btn", form);
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    const setInvalid = (input, invalid) => {
      input.closest(".field").classList.toggle("is-invalid", invalid);
      input.setAttribute("aria-invalid", String(invalid));
    };

    const shake = () => {
      form.classList.remove("is-shaking");
      void form.offsetWidth; // restart the animation
      form.classList.add("is-shaking");
    };

    // The server says the last attempt failed: shake once and put the cursor where it helps.
    if (form.dataset.failed === "true") {
      shake();
      (email.value ? password : email).focus();
    }

    [email, password].forEach((input) =>
      input.addEventListener("input", () => {
        if (input.closest(".field").classList.contains("is-invalid")) setInvalid(input, false);
      })
    );

    if (reveal) {
      reveal.addEventListener("click", () => {
        const show = password.type === "password";
        password.type = show ? "text" : "password";
        reveal.setAttribute("aria-pressed", String(show));
        reveal.setAttribute("aria-label", show ? "Hide password" : "Show password");
        password.focus({ preventScroll: true });
        const end = password.value.length;
        password.setSelectionRange(end, end);
      });
    }

    const checkCaps = (event) => {
      if (!capsHint || typeof event.getModifierState !== "function") return;
      capsHint.hidden = !event.getModifierState("CapsLock");
    };
    password.addEventListener("keydown", checkCaps);
    password.addEventListener("keyup", checkCaps);
    password.addEventListener("blur", () => { if (capsHint) capsHint.hidden = true; });

    form.addEventListener("submit", (event) => {
      const emailOk = emailPattern.test(email.value.trim());
      const passwordOk = password.value.length > 0;
      setInvalid(email, !emailOk);
      setInvalid(password, !passwordOk);
      if (!emailOk || !passwordOk) {
        event.preventDefault();
        shake();
        (emailOk ? password : email).focus();
        return;
      }
      email.value = email.value.trim();
      submit.classList.add("is-loading");
      submit.setAttribute("aria-busy", "true");
      // Disable after the browser has collected the form data.
      setTimeout(() => { submit.disabled = true; }, 0);
    });

    // Restore the button if the page comes back from the back/forward cache.
    addEventListener("pageshow", () => {
      submit.classList.remove("is-loading");
      submit.disabled = false;
      submit.removeAttribute("aria-busy");
    });

    const demoFill = $(".demo-fill");
    if (demoFill) {
      demoFill.addEventListener("click", () => {
        email.value = demoFill.dataset.email;
        password.value = demoFill.dataset.password;
        [email, password].forEach((input) => setInvalid(input, false));
        submit.focus();
        toast("Demo details filled in. Press Sign in.");
      });
    }
  }

  /* ---------- Member home ---------- */
  // Greeting by the visitor's own clock, not the server's.
  const greeting = $("[data-greeting]");
  if (greeting) {
    const hour = new Date().getHours();
    greeting.textContent = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  }

  // Count numbers up when they first appear.
  const countUp = (el) => {
    const target = parseFloat(el.dataset.count);
    const decimals = (el.dataset.count.split(".")[1] || "").length;
    const prefix = el.dataset.prefix || "";
    if (reducedMotion) { el.textContent = prefix + target.toFixed(decimals); return; }
    const start = performance.now();
    const duration = 1400;
    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 4);
      el.textContent = prefix + (target * eased).toFixed(decimals);
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const ring = $(".ring__value");
  const fill = $(".track__fill");
  const animateRewards = () => {
    // Set through the CSSOM so the Content-Security-Policy can forbid inline styles.
    if (ring) ring.style.strokeDashoffset = String(326.73 * (1 - parseFloat(ring.dataset.progress)));
    if (fill) fill.style.width = (parseFloat(fill.dataset.progress) * 100).toFixed(1) + "%";
  };
  if (ring || fill) requestAnimationFrame(() => requestAnimationFrame(animateRewards));

  const counters = $$("[data-count]");
  if (counters.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        countUp(entry.target);
        io.unobserve(entry.target);
      });
    }, { threshold: 0.4 });
    counters.forEach((el) => io.observe(el));
  }

  // Account menu
  const account = $(".account");
  if (account) {
    const trigger = $(".avatar-btn", account);
    const setOpen = (open) => {
      account.classList.toggle("is-open", open);
      trigger.setAttribute("aria-expanded", String(open));
      if (open) {
        const first = $(".account__menu .menu-item", account);
        if (first) first.focus();
      }
    };
    trigger.addEventListener("click", () => setOpen(!account.classList.contains("is-open")));
    document.addEventListener("click", (event) => { if (!account.contains(event.target)) setOpen(false); });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && account.classList.contains("is-open")) { setOpen(false); trigger.focus(); }
    });
  }

  // Bag: add favourites
  const bag = $(".bag-btn");
  const bagCount = $(".bag-btn__count");
  let items = 0;
  $$(".add-btn").forEach((btn) =>
    btn.addEventListener("click", () => {
      items += 1;
      if (bagCount) {
        bagCount.textContent = String(items);
        bagCount.classList.add("has-items");
      }
      if (bag) {
        bag.setAttribute("aria-label", `Your bag, ${items} item${items === 1 ? "" : "s"}`);
        bag.classList.remove("is-bumped");
        void bag.offsetWidth;
        bag.classList.add("is-bumped");
      }
      btn.classList.add("is-added");
      setTimeout(() => btn.classList.remove("is-added"), 900);
      toast(`${btn.dataset.name} added to your bag`);
    })
  );

  // Subtle 3D tilt on the member card (pointer devices only)
  const card = $(".aurora-card");
  if (card && !reducedMotion && matchMedia("(hover: hover)").matches) {
    card.addEventListener("pointermove", (event) => {
      const r = card.getBoundingClientRect();
      const x = (event.clientX - r.left) / r.width - 0.5;
      const y = (event.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(800px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg)`;
    });
    card.addEventListener("pointerleave", () => { card.style.transform = ""; });
  }
})();
