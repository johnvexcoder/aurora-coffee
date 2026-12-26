// Central settings. Everything secret comes from environment variables on Vercel.

/** The single showcase member. Its password is only stored as an scrypt hash. */
export const DEMO_MEMBER = Object.freeze({
  email: "member@auroracoffee.com",
  displayName: "Avery",
  passwordHash: "scrypt$16384$8$1$aZLsNMc_ZXCxvwkoLNmvsg$MZQFkvmXoeMfivjbhHEHmWJ72x9Nkeh-u4P50_37R_w",
  // Shown on the sign-in page so portfolio visitors can try the flow. Not used to check passwords.
  passwordHint: "GoldenHour",
});

export const LOCKOUT = Object.freeze({
  maxAttempts: 5,
  lockSeconds: 15 * 60,
});

export const SESSION = Object.freeze({
  /** Plain sign-in: the token itself expires after 12 hours. */
  ttlSeconds: 12 * 60 * 60,
  /** "Keep me signed in": persistent cookie for 14 days. */
  rememberSeconds: 14 * 24 * 60 * 60,
});

const DEV_ONLY_SECRET = "aurora-local-development-secret-do-not-deploy";

/**
 * The key that signs session cookies. Deployed environments must set SESSION_SECRET;
 * local development and tests fall back to a fixed key so the project runs out of the box.
 */
export function sessionSecret() {
  const secret = process.env.SESSION_SECRET;
  if (secret && secret.length >= 32) return secret;
  const deployed = process.env.VERCEL_ENV === "production" || process.env.VERCEL_ENV === "preview";
  if (deployed) {
    throw new MissingSecretError();
  }
  return DEV_ONLY_SECRET;
}

export class MissingSecretError extends Error {
  constructor() {
    super("SESSION_SECRET is not set (or is shorter than 32 characters). Add it in Vercel → Project → Settings → Environment Variables.");
    this.name = "MissingSecretError";
  }
}
