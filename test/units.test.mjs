import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { hashPassword, sign, unsign, verifyPassword } from "../lib/crypto.js";
import { html, raw } from "../lib/html.js";
import { createLockout, memoryStore } from "../lib/lockout.js";

describe("passwords", () => {
  test("scrypt hashes verify, and wrong passwords don't", async () => {
    const stored = await hashPassword("correct horse");
    assert.match(stored, /^scrypt\$16384\$8\$1\$/);
    assert.equal(await verifyPassword("correct horse", stored), true);
    assert.equal(await verifyPassword("correct horsf", stored), false);
  });

  test("the same password hashes differently each time (random salt)", async () => {
    assert.notEqual(await hashPassword("x"), await hashPassword("x"));
  });

  test("malformed hashes never verify", async () => {
    assert.equal(await verifyPassword("x", "md5$abc"), false);
  });
});

describe("signed values", () => {
  test("round-trip, and any edit breaks the signature", () => {
    const token = sign("hello", "k".repeat(32));
    assert.equal(unsign(token, "k".repeat(32)), "hello");
    assert.equal(unsign(token.replace("hello", "hellp"), "k".repeat(32)), null);
    assert.equal(unsign(token, "other-key".repeat(4)), null);
    assert.equal(unsign("no-dot", "k".repeat(32)), null);
  });
});

describe("HTML escaping", () => {
  test("interpolated values are escaped; html`` and raw() are not", () => {
    const name = `<script>alert("x")</script>`;
    assert.equal(String(html`<p>${name}</p>`), "<p>&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;</p>");
    assert.equal(String(html`<div>${html`<b>${"&"}</b>`}</div>`), "<div><b>&amp;</b></div>");
    assert.equal(String(html`${raw("<svg/>")}`), "<svg/>");
    assert.equal(String(html`${[1, null, false, "a"]}`), "1a");
  });
});

describe("lockout", () => {
  const policy = { maxAttempts: 3, lockSeconds: 60 };

  function setup() {
    let t = 1_000_000;
    const clock = { now: () => t, advance: (s) => { t += s * 1000; } };
    return { clock, lock: createLockout(memoryStore(clock.now), policy) };
  }

  test("locks once the limit is reached and reports time left", async () => {
    const { lock } = setup();
    await lock.recordFailure("a@b.co");
    await lock.recordFailure("a@b.co");
    assert.equal(await lock.attemptsRemaining("a@b.co"), 1);
    assert.equal(await lock.lockSecondsLeft("a@b.co"), 0);
    await lock.recordFailure("a@b.co");
    assert.equal(await lock.lockSecondsLeft("a@b.co"), 60);
  });

  test("the lock expires and the count starts over", async () => {
    const { lock, clock } = setup();
    for (let i = 0; i < 3; i++) await lock.recordFailure("a@b.co");
    clock.advance(60);
    assert.equal(await lock.lockSecondsLeft("a@b.co"), 0);
    assert.equal(await lock.attemptsRemaining("a@b.co"), 3);
  });

  test("emails are compared case- and space-insensitively", async () => {
    const { lock } = setup();
    for (let i = 0; i < 3; i++) await lock.recordFailure("  A@B.co ");
    assert.ok((await lock.lockSecondsLeft("a@b.co")) > 0);
  });

  test("a successful sign-in clears earlier failures", async () => {
    const { lock } = setup();
    await lock.recordFailure("a@b.co");
    await lock.recordSuccess("a@b.co");
    assert.equal(await lock.attemptsRemaining("a@b.co"), 3);
  });
});
