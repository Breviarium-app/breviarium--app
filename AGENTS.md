# Breviarium app

Mobile app for praying the Liturgy of the Hours, with the Gospel of the day and more. Vue 3 + Ionic + Capacitor (Android and iOS), built with Vite.

## Commands

Use `pnpm` (Node version in `.nvmrc`). `make help` lists every target.

- `pnpm i` — install dependencies
- `pnpm run dev` — dev server (`make run`)
- `pnpm run build` — typecheck (`vue-tsc -b`) and build
- `pnpm run test` — unit tests (vitest), in `tests/unit/`
- `npx cap sync` — copy the build to the native projects (`make sync-all`)
- `make local-breviarium` / `make remote-breviarium` — link a local `breviarium--core` checkout or go back to the npm one

## Layout

- `src/modules/` — feature modules: `app` (main UI, stores, locales), `account`, `escrute`, `onboarding`, `texts`
- `src/modules/texts/` — over-the-air liturgy texts: downloads newer texts from `VITE_TEXTS_BASE_URL`, stores them on the device, and feeds them to the `breviarium` library as a dataset. With no URL set, only the texts bundled in the library are used.
- `src/modules/app/locales/` — `es.json` and `en.json`; add keys to both
- `android/`, `ios/` — native Capacitor projects
- `deploy/` — release scripts; `.github/workflows/` — CI

The liturgy content comes from the `breviarium` npm package (`breviarium--core`). Fix text problems there, not here.

## Rules

- When you add, change or remove a feature, update the release notes in `src/modules/onboarding/releaseNotes.ts`.
- Keep user-facing strings in the locale files, not in components.
- Add or update unit tests for logic changes, and run `pnpm run build` and `pnpm run test` before committing.
- Don't commit `.env` files. New env vars go in `.env.example` with a comment.

## Commits

Use Conventional Commits: `feat:`, `fix:`, `chore:`, `docs:`, `refactor:`, `test:`, `ci:`, `build:`. Keep the subject short and in the imperative.
