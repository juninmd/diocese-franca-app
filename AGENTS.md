# AGENTS.md

Diocese of Franca app: a REST API (`backend/`) that scrapes https://diocesefranca.org.br/ into JSON, and an Expo / React Native app with a web build (`mobile/`).

## Stack

- Backend: TypeScript (strict), Node.js, Express 5, Axios, Cheerio, html-entities; Jest (ts-jest) and Supertest. pnpm 10.
- Mobile: TypeScript (strict), Expo SDK 58, React Native 0.88, React Navigation 7, expo-notifications, expo-location; Playwright for E2E.
- No linter is configured.

## Commands

```bash
# API (from backend/)
pnpm install && pnpm dev                   # tsx watch on PORT, default 3000
pnpm typecheck && pnpm test && pnpm build  # CI gate; the tests also check data/ integrity
pnpm scrape                                # needs network; rewrites backend/data/*.json (sync:diocese skips news)

# App (from mobile/)
pnpm install && pnpm web                   # localhost web talks to http://localhost:3000
pnpm typecheck                             # CI gate; run the web export too, CI only builds it after merge

# E2E (from mobile/; CI does not run it, so run it before a UI PR)
pnpm exec expo export -p web && npx playwright test   # needs the API on :3000; serves dist on :3001
git checkout -- screenshots                # the specs rewrite tracked prints; keep only the ones you meant
```

The unit tests in `mobile/src/**/__tests__` have no runner in `mobile/` yet. Run them with the Jest from `backend/`.

## Structure

- `backend/src/routes/`: API routes. `backend/src/index.ts`: app, rate limit, `/api/health`. `backend/src/utils/`: one responsibility per module (`fileStore`, `catalog`, `geocode`, `chapelParser`, `nextMass`). `backend/src/middleware/cache.ts`. `backend/src/scraper.ts`.
- `backend/src/types.ts`: API domain types. `backend/data/`: scraped JSON, plus the manual `depara.json` and the `addressCoords.json` cache.
- `mobile/src/`: components, hooks (`useData.ts`), services (`api.ts`, `cache.ts`), theme, context (`SearchContext.tsx`), navigation (`navigation/types.ts`), domain types (`types.ts`).
- `mobile/src/screens/MassesScreen.tsx` with `components/masses/`: filters and grouping are pure functions in `massUtils.ts`.
- `mobile/e2e/`: Playwright specs against the exported web build and real API data. `backend/tests/`: Jest.
- `docs/deploy.md`: what each merge publishes, workflows. `backend/README.md`: endpoints and data shapes.

## Conventions

- Keep files short (informal limit about 180 lines); one module per responsibility. Avoid `any`.
- Remote data in the app goes through `useResource` / `mobile/src/hooks/useData.ts` (stale-while-revalidate cache in `services/cache.ts`). Screens do not call `services/api.ts` directly.
- Backend routes read the catalog through `utils/catalog.getCatalog()` (cached by mtime). Data responses carry `Cache-Control`.
- The next mass is computed on the device (`utils/massTime.computeNextMass`). The backend `utils/nextMass` uses America/Sao_Paulo.
- Notifications: always `await Notifications.requestPermissionsAsync()` before `scheduleNotificationAsync()`.
- Theme tokens are in `mobile/src/theme/index.ts` ("Vitral Vivo"). Light and dark follow the system. `colors.primary` follows the liturgical color (`theme/liturgy.ts`); both are resolved at app start. Text on `primary` uses `colors.onPrimary`; dark heroes use `colors.hero*`. Fonts: Fraunces (titles), Manrope (UI).
- App icon: `mobile/assets/logo.svg` is the source of `icon.png`, `adaptive-icon.png`, `splash-icon.png` and `favicon.png`. `notification-icon.svg`/`.png` must stay white on transparent, because Android paints the status bar icon from its alpha channel.
- Motion: use `FadeIn`, `PressableScale`, `Pop`, `Pulse` from `components/ui/Motion.tsx`; they respect reduced motion via `hooks/useReduceMotion`. Universal search: `useSearch().open()`.
- Empty and error states use a warm tone ("Puxa, ..."). Use `activeOpacity={0.8}` on list and detail touches.
- Playwright locators use regex (`getByText(/Diocese de Franca/i)`), because React Native Web breaks multi-line text.
- Chapels: `utils/chapelParser.ts` writes `chapels[].masses` (`{ dayOfWeek, time }`) and `chapels[].massNotes` for irregular times (e.g. "1º domingo do mês"). Only `churches.json` holds them, not `masses.json`.
- Geocoding: `utils/geocode.ts` (Nominatim, 1 request/s), cached in `data/addressCoords.json` by id. It re-queries only when the address changes. `manual: true` pins a coordinate. Results more than 12 km from the city center are discarded. `coordinatesPrecision` is `address`, or `city` as fallback.
- Parsers: site HTML is sometimes pasted from Word, and `htmlText` treats source line breaks as spaces. Validate changes to `massParser` or `parishParser` against real pages (ids 2014–2265), not only fixtures.

## Gotchas

- The scraper never overwrites a JSON file with an empty or much smaller result (`utils/fileStore.writeIfSane`). It keeps priest ids, because app favorites depend on them.
- Manual data fixes go in `backend/data/depara.json`; the scraper does not overwrite it.
- `mobile/.env.example` documents `API_BASE_URL`, but the code does not read it yet (issue 90). The URL lives in `mobile/src/services/api.ts`.
- A push to `master` that touches `mobile/**` publishes GitHub Pages and the APK (`apk-latest`); `backend/**` publishes the API image. There is no staging. Manifests live in `juninmd/app-charts/diocese-franca` (ArgoCD).
- The web build is served under `/diocese-franca-app/` (`experiments.baseUrl` in `app.json`). A plain static server at the root answers 404 for the bundle and the page stays blank.
- Outside dev the app uses `https://diocese-franca.antonio-code.duckdns.org`; web on localhost uses `http://localhost:3000`.
- `catalogUpdatedAt` in `/api/health` is the file mtime, so in the container it is the image build date, not the scrape date. Do not show it to users as "atualizado em".
- Mass times are Franca local time. Use `dioceseClock()` instead of `new Date().getHours()`, and fix the clock in tests (`page.clock.setFixedTime`).
- Playwright output (`test-results/`) is generated and gitignored.

## Do not

- Do not commit `.env`. Use `.env.example` and variable names only.
- Do not hardcode another API URL outside `mobile/src/services/api.ts`.
- Do not edit lockfiles (`pnpm-lock.yaml`) by hand.
- Do not use mocks in place of real data in integration and E2E tests.

<!-- base-actions-main-policy -->
## GitHub Actions — padrão obrigatório (@main)

- Referencie as actions internas sempre pelo branch, nunca por SHA:
  - `uses: juninmd/base-actions/<action>@main`
  - `uses: juninmd/base-actions/.github/workflows/<arquivo>.yml@main`
- Não fixe `@<sha>` em `juninmd/base-actions`: a atualização é centralizada no
  `main` e passa a valer no próximo run.
- PRs cujos checks não iniciam por billing/spending limit são mesclados pelo bot central
  `juninmd/base-actions/.github/workflows/auto-merge-billing-blocked.yml`.
  Para impedir o merge automático de um PR, aplique a label `do-not-merge`.
