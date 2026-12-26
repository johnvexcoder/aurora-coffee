import { LOCKOUT } from "./config.js";

/*
 * Brute-force protection: after LOCKOUT.maxAttempts wrong passwords the account is locked
 * for LOCKOUT.lockSeconds, even for the right password.
 *
 * Serverless functions don't share memory, so the counter needs a shared store to be exact.
 * If an Upstash Redis database is connected (free on Vercel Hobby through the Marketplace),
 * it is used automatically. Without one, each function instance keeps its own counter: fine
 * for a demo, but a determined attacker could spread attempts across instances.
 */

const key = (email) => String(email ?? "").trim().toLowerCase();

/** In-process store; also used by the tests with a fake clock. */
export function memoryStore(now = () => Date.now()) {
  const failures = new Map(); // email -> { count, resetAt }
  const locks = new Map(); // email -> lockedUntil

  return {
    kind: "memory",
    async lockSecondsLeft(email) {
      const until = locks.get(email);
      if (!until) return 0;
      const left = Math.ceil((until - now()) / 1000);
      if (left <= 0) { locks.delete(email); return 0; }
      return left;
    },
    async failureCount(email) {
      const entry = failures.get(email);
      if (!entry || entry.resetAt <= now()) return 0;
      return entry.count;
    },
    async addFailure(email, windowSeconds) {
      const entry = failures.get(email);
      const fresh = !entry || entry.resetAt <= now();
      const next = { count: fresh ? 1 : entry.count + 1, resetAt: fresh ? now() + windowSeconds * 1000 : entry.resetAt };
      failures.set(email, next);
      return next.count;
    },
    async lock(email, seconds) {
      locks.set(email, now() + seconds * 1000);
      failures.delete(email);
    },
    async clear(email) {
      failures.delete(email);
    },
    /** Tests only. */
    reset() {
      failures.clear();
      locks.clear();
    },
  };
}

/** Upstash Redis over its REST API, so no client library is needed. */
export function redisStore(url, token, fetchImpl = fetch) {
  const call = async (...command) => {
    const res = await fetchImpl(url, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(command),
    });
    if (!res.ok) throw new Error(`Redis responded ${res.status}`);
    return (await res.json()).result;
  };
  return {
    kind: "redis",
    async lockSecondsLeft(email) {
      const ttl = await call("TTL", `aurora:lock:${email}`);
      return ttl > 0 ? ttl : 0;
    },
    async failureCount(email) {
      return Number(await call("GET", `aurora:fail:${email}`)) || 0;
    },
    async addFailure(email, windowSeconds) {
      const count = await call("INCR", `aurora:fail:${email}`);
      if (count === 1) await call("EXPIRE", `aurora:fail:${email}`, windowSeconds);
      return count;
    },
    async lock(email, seconds) {
      await call("SET", `aurora:lock:${email}`, "1", "EX", seconds);
      await call("DEL", `aurora:fail:${email}`);
    },
    async clear(email) {
      await call("DEL", `aurora:fail:${email}`);
    },
  };
}

function defaultStore() {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  return url && token ? redisStore(url, token) : memoryStore();
}

export function createLockout(store = defaultStore(), policy = LOCKOUT) {
  return {
    store,
    /** Seconds until the account unlocks; 0 if it isn't locked. */
    async lockSecondsLeft(email) {
      return store.lockSecondsLeft(key(email));
    },
    async attemptsRemaining(email) {
      const used = await store.failureCount(key(email));
      return Math.max(0, policy.maxAttempts - used);
    },
    async recordFailure(email) {
      const count = await store.addFailure(key(email), policy.lockSeconds);
      if (count >= policy.maxAttempts) await store.lock(key(email), policy.lockSeconds);
      return count;
    },
    async recordSuccess(email) {
      await store.clear(key(email));
    },
  };
}

/** Shared by the functions; lives as long as the function instance stays warm. */
export const lockout = createLockout();
