/**
 * Public base URL where the texts dataset is published (see breviarium--core/docs/ota-dataset.md),
 * without a trailing slash. When unset, over-the-air updates are disabled and the app only uses the
 * texts bundled in the binary.
 */
export const TEXTS_BASE_URL: string | undefined =
    (process.env.EXPO_PUBLIC_TEXTS_BASE_URL ?? '').trim().replace(/\/+$/, '') || undefined;

/**
 * Minimum time between two checks when the app comes back to the foreground. Opening the app (cold
 * start) always checks; this only avoids a request each time the user flips between apps.
 */
export const RESUME_MIN_INTERVAL_MS = 5 * 60 * 1000;

/** Minimum time before retrying after a failed attempt (offline, server down...). */
export const FAILED_RETRY_MS = 15 * 60 * 1000;

/** Delay after startup before checking, so it never competes with the first render. */
export const STARTUP_CHECK_DELAY_MS = 3000;

/** Minimum time between two manual checks (settings button), counted from the last successful check of any kind. */
export const MANUAL_CHECK_MIN_INTERVAL_MS = 5 * 60 * 1000;

/** How long until a manual check is allowed again: 0 when it already is. */
export const manualCheckWaitMs = (lastCheckAt: number | undefined, now: number): number =>
    lastCheckAt === undefined ? 0 : Math.max(0, lastCheckAt + MANUAL_CHECK_MIN_INTERVAL_MS - now);
