# Breviarium: feature inventory and React Native migration status

Reference for the port. The Vue app (`../src/modules/*`) is the source of truth until parity. Delete nothing there
until every line below is `[x]`.

Legend: `[x]` ported · `[~]` partial (note says what is missing) · `[ ]` not started

## 1. Navigation and routes (same paths as vue-router)

- [x] Tabs: `/home`, `/prayer-intentions`, `/diary`, `/settings`; `/` redirects to `/home`
- [x] Liquid Glass tab bar (iOS 26+), floating blurred pill elsewhere, hides on scroll in prayer pages
- [x] `/prayer/{laudes,vesperae,tertia,sexta,nona,officium,completorium,evangelium}`
- [x] `/prayer/deceased/{officium,laudes,vesperae,tertia,sexta,nona}`
- [x] `/popular-prayers`, `/popular-prayers/:prayer`
- [x] `/:year/:month/:day` and `/:year/:month/:day/{laudes,vesperae,tertia,sexta,nona,officium,completorium,evangelium-lectiones,evangelium}`
- [x] `/:year/:month/:day/saint`, `/saint`, `/saint/:month/:day/:name`
- [x] `/bible`, `/bible/:id`, `/bible/:id/:chapter`
- [x] `/escrutes` (redirects to `/diary?section=escrutes`), `/escrutes/:id`, `/escrutes/:id/:lectureId`
- [x] `/profile`, `/settings/alerts`, `/privacy`, `/about`
- [x] Catch-all redirects to `/home` (`+not-found.tsx`)
- [~] Deep links: the `breviarium://` scheme opens any route through expo-router (as Vue's `appUrlOpen`). Universal / app links for `app.breviarium.es` need native config (associated domains, intent filters) still to add

## 2. Home

- [x] Date navigator: previous/next, swipe, calendar picker, "today"
- [x] Liturgical colour dot, rank, celebration name
- [x] "Now" card with the hour that corresponds to the time of day
- [x] Hours grid (laudes, tertia, sexta, nona, vesperae, completorium, officium)
- [x] Deceased office entry (hour picker sheet)
- [x] Rows: Gospel, saint, popular prayers, Bible
- [x] Saint banner with the day's saint(s)
- [x] Liturgy-hours info badge and sheet (`LiturgyHoursInfo`)
- [x] Open-in-app banner (web only) (not needed in the native app; web banner still to decide)
- [x] What's new modal after an update (`WhatsNewModal`; `welcome.ts` is only a console banner, not needed)

## 3. Prayer pages

- [x] Laudes, Vesperae, Tertia/Sexta/Nona, Officium, Completorium, Evangelium
- [x] Invitatory (hideable), hymn, psalms with antiphons, readings, responsories, canticles, closing prayer
- [x] Latin/Spanish prayer selector (Pater, Benedictus, Magnificat, Nunc dimittis, Te Deum)
- [x] Settings that alter the hour: laudes+gospel, laudes+office, vesperae+office, bienal office, deceased
- [x] Liturgy info header (date, rank, colour), share button
- [x] Preces with the user's prayer intentions (`CustomPrayersBlock`)
- [x] Table of contents (`PrayerToc`) (tap to open; sections are the page's titles)
- [x] Auto-scroll button and speed
- [x] Text to speech button, floating button, quick settings, sentence highlighting (whole paragraph is highlighted, not the exact sentence)
- [x] Note button (opens diary entry with a reference to the page) (the text selection is not captured as a quote)
- [x] Alert button/sheet (`PrayerAlertModal`)
- [x] Copy link and toast (`CopyLink`, `useShareLink`)
- [x] Prayer log tracking when a prayer page opens (store ported, wiring pending)
- [x] Keep screen awake while reading (hook exists, wired to the setting)

## 4. Popular prayers

- [x] Grouped list with "Ahora" badge at midday (Angelus / Regina Coeli in Easter)
- [x] All static prayers: Padre Nuestro, Credo, Acordaos, Acto de contrición, Alma de Cristo, Ave maris stella,
  Comunión espiritual, Consagración, Espíritu Santo, Padre Pío, Newman, Don Bosco, San José, Regina Coeli,
  Sagrada Familia, Salve, San Miguel, Soneto, Sub tuum, Letanías (Santo Nombre, Humildad, San José), Divina Misericordia
- [x] Rosary with mysteries by weekday, Via Crucis, Coronilla de San Miguel, Treintena a San José
- [x] Timer meditation (`TimerMeditation`, bell sound)

## 5. Deceased office

- [x] Officium, laudes, vesperae, intermedium pages with `DeceasedPsalmBlock`, `DeceasedReadingBlock`
- [x] Entry modal (action sheet with the hours)

## 6. Saints

- [x] Saint of the day page and per-saint detail with search (`SaintPage`, `SaintDetailPage`, `SaintList`)
- [x] Search normalisation (`search.ts`)

## 7. Bible

- [x] Book list with search, continue reading, escrutes shortcut (`BiblePage`)
- [x] Book chapters, last read highlighted (`BibleBookPage`)
- [x] Chapter reader (`BibleChapterPage`): verse tap (note / start escrute), options (cross references toggle), last read, auto-scroll, previous/next across books, scroll to `#v` verse (param `verse`)
- [x] Cross-reference trail (store, toggle and floating UI)
- [x] Bible store with persistence (`bible.lastRead`)

## 8. Diary

- [~] Diary tab: prompts, entries grouped by day (Hoy / Ayer), search, day filter via calendar, pagination (15). Missing: the calendar no longer highlights days that have notes (the native picker cannot)
- [x] Entry modal: create, edit, delete with confirm, reference card
- [x] Diary store with account sync (store and API ported, UI pending)

## 9. Escrutes (scripture study)

- [x] List inside the diary tab (`EscrutesList`), `StartEscruteModal`, `PassageInput`
- [x] Escrute page with graph (svg) / list view, rename, delete; floating trail in the Bible (`EscruteTrail`)
- [x] Lecture page (jumps, notes, delete), note modal, scripture text
- [x] Store, API and account sync (incl. sync on sign in)

## 10. Prayer intentions

- [x] List with drag reorder, add/edit modal, delete with confirm, empty state, privacy line
- [x] Store with account sync (ported, UI pending)

## 11. Settings (`/settings`), in the same order as Vue

- [x] Account link (avatar, name or "Log in", email or hint) -> `/profile`
- [x] Prayer toggles: laudes+gospel, laudes+office, vesperae+office, hide invitatory, bienal office, deceased,
  prefer Latin prayers
- [x] Alerts link with summary ("N active"/"off", native only) -> `/settings/alerts`
- [x] Reading: font size slider with live preview, auto-scroll switch + speed slider, keep awake, cross references
- [x] Text to speech: enable, floating button, voice, rate, pitch, test voice, install voices (Android)
- [x] Appearance: system/light/paper/moon/dark swatches; for "system" a light variant (paper/light) and a dark variant (moon/dark)
- [x] Language selector
- [x] Texts update row (only when OTA is enabled): version, source, check now, toasts, cool-down
- [x] Prayer week (summary, 7 day bullets, last week total)
- [x] General: haptics (native only)
- [x] Version number pill -> release notes history, breviarium.es link
- [x] Community: WhatsApp, Telegram, X, LinkedIn, website
- [x] Alerts page: one row per prayer (officium, laudes, tertia, angelus, sexta, nona, vesperae, completorium),
  toggle + time picker, permission denied toast, Android exact alarm card
- [x] Notifications scheduling (daily, channel on Android), opening a notification routes to the prayer. Android exact-alarm card opens the system screen but cannot detect the current state

## 12. Account

- [x] Backend client (session, refresh lock, sign out hook)
- [x] Profile page: identity card, details edit (name, country, city), verify email, change password, newsletter, logout
- [x] Login, signup, add password to a Google-only account, Google sign-in (native via `@react-native-google-signin`, web via popup; hidden without `EXPO_PUBLIC_GOOGLE_CLIENT_ID`; untested against real Google clients)
- [x] Sync on sign in: settings, alerts, intentions, diary, prayer log, escrutes

## 13. Other

- [x] About page (features list, mission, church quotes, release notes)
- [x] Privacy page
- [x] Release notes (`releaseNotes.ts`)
- [x] OTA texts (download, verify, store, apply, check at startup and on resume)
- [x] i18n es/en with plurals and interpolation
- [x] Themes: light, paper, moon, dark, system
- [x] Haptics, keep-awake hooks
- [~] Unit tests ported: prayerLog, toc (still imports the Vue source), masses. Done: escrute, saintSearch, speechText. Pending: prayerLogStore, texts, alerts

## 14. Housekeeping before deleting the Vue app

- [x] `.env.example` for app-rn
- [x] App icon, splash, Android adaptive icon, notification icon, favicon
- [ ] Fastlane / CI / `deploy/` scripts pointing at the Expo project
- [ ] Release notes entry for the rewrite
- [ ] Manual QA on web, iOS (with and without Liquid Glass) and Android
