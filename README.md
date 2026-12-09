# OnDemand — Services Booking App

An isomorphic (server-rendered) React app where customers browse local professionals
(plumbers, cleaners, trainers and more) and book them on demand.

**Stack:** React 18 · Redux (Flux pattern) + redux-thunk · Immutable.js · reselect ·
React Router 6 · Express REST API · JSON Web Tokens · Webpack 5 · Babel 7 · Jest

## Quick start

```bash
npm install
npm run dev          # webpack --watch + server with auto-restart → http://localhost:3000
```

Sign in with **demo@ondemand.dev / password123**.

| Script | What it does |
| --- | --- |
| `npm run dev` | Development: rebuilds the bundle and restarts the server on change |
| `npm run build` | Production bundle (minified, content-hashed, vendor split) |
| `npm start` | Production server (requires `JWT_SECRET`, see `.env.example`) |
| `npm test` | Jest unit tests (reducers, selectors, JWT utils, API validation) |
| `npm run bench` | Benchmarks: Immutable.js vs. plain-object updates, memoized vs. recomputed selectors |
| `npm run build:stats` | Writes `webpack-stats.json` for bundle analysis (e.g. webpack.github.io/analyse) |

Production example (PowerShell): `copy .env.example .env`, set `JWT_SECRET`, then `npm run build; npm start`.

## Project structure

The code is organised **by feature**. Each feature owns its API calls, Redux
logic, and UI, so a feature can be understood, tested, or removed on its own.

```
server/                         Express: REST API + server-side rendering
  start.js                      entry: dotenv + @babel/register
  index.js                      app wiring (middleware, static, /api, SSR)
  config.js                     env-based config (fails fast without JWT_SECRET in prod)
  api/
    routes/                     auth.js · services.js · bookings.js
    middleware/                 authenticate (JWT) · rateLimit · errorHandler · securityHeaders
    validators/                 request validation (unit tested)
    data/db.js                  in-memory repository (swap for a real database)
    utils/                      HttpError · asyncHandler
  ssr/                          renderPage (match → loadData → render) · htmlTemplate · assets

src/                            Shared by browser and server (isomorphic)
  client.jsx                    browser entry: hydrate with the server's state
  app/
    App.jsx · routes.js         one route table for client and server
    store/                      configureStore · rootReducer · serialize · middleware/
  features/
    auth/                       api · actionTypes · actions · reducer · selectors · components/ · pages/
    services/                   (same layout)
    bookings/                   (same layout)
  shared/                       code used by several features
    api/httpClient.js           fetch wrapper: JSON, Bearer token, timeout, ApiError
    components/ hooks/ utils/ constants/

public/styles.css               global styles
scripts/benchmark.js            performance benchmarks
docs/REQUIREMENTS.md            business → technical requirement mapping
```

### Data flow (Flux / Redux)

```
Component ──dispatch(thunk)──▶ actions.js ──▶ api.js ──▶ httpClient ──▶ REST API
    ▲                              │
    │                        dispatch(action)
    │                              ▼
 useSelector ◀── selectors.js ◀── reducer.js (Immutable.js state)
 (memoized)
```

* **One-way flow:** components never change state directly; they dispatch actions.
* **Immutable state:** every slice is an Immutable.js `Map`. Updates share structure,
  so an unchanged slice keeps the same reference and change checks are cheap.
* **Selectors** (reselect) convert Immutable data to plain JS once per change, so
  components get stable props and `React.memo` can skip renders.
* **Cross-slice reactions:** the bookings reducer handles `auth/LOGOUT`, so one user's
  data is never shown to the next.

### Isomorphic rendering

1. The server matches the URL against `src/app/routes.js`.
2. It awaits each matched route's `loadData` thunk on a fresh store, calling the same
   API modules the browser uses.
3. It renders `<App>` to HTML and embeds the state (XSS-escaped) in the page.
4. The browser creates its store from that state and **hydrates**. Cached data stops
   the client from fetching the same data again.

Auth is browser-only (token in `localStorage`). During SSR, `auth.initialized` is
`false`, so protected pages render a placeholder and hydration still matches.

### Authentication (JWT)

* `POST /api/auth/login` → `{ token, user }`. The token is HS256-signed, has an issuer,
  and expires after 1h by default.
* The client stores the token, schedules auto-logout at `exp`, and checks it again
  with `GET /api/auth/me` on page load.
* Any `401` from any feature dispatches `logout` through `handleUnauthorized`.
* On the server, passwords are hashed with bcrypt, login is rate limited, and error
  messages are generic.
* Production note: storing the token in an `httpOnly` cookie (with CSRF protection)
  further limits the damage an XSS attack can do. `localStorage` keeps this demo simple.

## REST API

| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| POST | `/api/auth/login` | – | `{ email, password }` → `{ token, user }` |
| GET | `/api/auth/me` | ✔ | current user |
| GET | `/api/services?category=&q=` | – | cacheable for 60 s |
| GET | `/api/services/:id` | – | 404 if unknown |
| GET | `/api/bookings` | ✔ | current user's bookings, newest first |
| POST | `/api/bookings` | ✔ | `{ serviceId, scheduledAt, hours, notes }` → 201 / 409 / 422 |
| PATCH | `/api/bookings/:id` | ✔ | `{ status: "cancelled" }` |

Errors always use the shape `{ error, details? }`.

## Performance and benchmarking

| Technique | Where |
| --- | --- |
| SSR + preloaded state (content without waiting for JS) | `server/ssr` |
| Vendor chunk split + content hashes + 30-day static caching | `webpack.config.js`, `server/index.js` |
| Bundle size budget (warns above 350 KB entry) | `webpack.config.js` → `performance` |
| Memoized selectors, `React.memo`, `useCallback`, `useMemo` | features/* |
| Debounced search | `shared/hooks/useDebouncedValue.js` |
| Optimistic UI for cancellations | `features/bookings/reducer.js` |
| Request de-duplication + 60 s client cache | `features/services/actions.js` |
| Dev instrumentation: slow-commit `<Profiler>`, slow-action middleware, TTFB/LCP | `shared/utils/perf.js`, `app/store/middleware` |

Example `npm run bench` result (5,000 records):

| Operation | per op |
| --- | --- |
| Update 1 record: `structuredClone` | ~37 ms |
| Update 1 record: object spread | ~8 ms |
| Update 1 record: Immutable `setIn` | **~0.03 ms** |
| Filter list: recompute every render | ~15 ms |
| Filter list: memoized selector | **~0.0004 ms** |

## Version control workflow

* Branches: `main` (always deployable) ← `feature/<ticket>-<slug>`, `fix/<slug>`.
* Commits follow [Conventional Commits](https://www.conventionalcommits.org/)
  (`feat(bookings): optimistic cancel`).
* Every pull request should pass `npm test` and `npm run build`.
