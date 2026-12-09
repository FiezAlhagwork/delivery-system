# E.GO Delivery: Admin Dashboard

The office's web dashboard: orders, captains, customers, the 80mm invoice, accounting, reports,
settings, users and the activity log. The UI is Arabic (RTL).

The data comes from the separate Laravel backend (`delivery-system`). This app is a client app only.
Its rules and structure are in [CLAUDE.md](CLAUDE.md).

## Run locally

Requires Node 20+ and the backend running (it serves the API and Reverb).

```bash
npm install
cp .env.example .env      # then fill in the values (see below)
npm run dev               # http://localhost:3000
```

| Command | What it does |
|---|---|
| `npm run dev` | dev server |
| `npm run build` / `npm run start` | production build, then run it |
| `npm run typecheck` / `npm run lint` | checks (both must pass) |
| `npm run gen:api` | regenerate `src/lib/api/schema.d.ts` from `openapi.yaml` |

## Environment

All variables are in [.env.example](.env.example).

- Everything with `NEXT_PUBLIC_` is baked into the build and is public. Changing a value means
  rebuilding.
- Clerk has separate dev and production instances. Production needs its own keys.
- `CLERK_SECRET_KEY` is server-only (used by the sign-in proxy). Never give it the `NEXT_PUBLIC_`
  prefix.

## Tests

| Command | What it runs |
|---|---|
| `npm test` | logic and component tests (Vitest + Testing Library). Fast, no backend needed |
| `npm run test:watch` | the same, re-running on save |
| `npm run test:e2e` | browser flows (Playwright) against the real local backend |
| `npm run test:e2e:watch` | same flows in a visible Chrome, slowed down to watch each step |

All tests live in `tests/`:

```
tests/
├── unit/          logic: format, validation, errors, schemas, alerts, realtime events…
├── components/    UI components with Testing Library (no backend)
├── e2e/           browser flows with Playwright, one file per screen
│   ├── helpers.ts shared steps: add a captain, take an order, deliver…
│   └── .auth/     saved sign-in sessions (generated, not committed)
├── helpers/       render with a seeded /me, fake axios errors
└── setup.ts       Vitest setup (jest-dom, dummy env)
```

- E2E covers every screen, one spec per screen:

  | Spec | What it covers |
  |---|---|
  | `auth` | sign-in page and wrong password |
  | `permissions` | staff sidebar and the manager-only routes |
  | `order-flow` | the full call → queue → assign → invoice PDF → delivered flow |
  | `orders` | edit, assign, switch captain, take back, cancel, reopen |
  | `captains` | add, edit, absent / present, profile, stop / reactivate |
  | `customers` | add, +963 search, edit, addresses, hide |
  | `dashboard` | counters, queue, captain board, sound button |
  | `search` | quick search by order number and mobile |
  | `accounting` | office share, balance, payment, cancel payment |
  | `reports` | four reports and Excel export |
  | `stats` | numbers, charts, period presets |
  | `settings` | save and restore a value, add an area and a cancel reason |
  | `users` | add, change role, stop / reactivate |
  | `activity-log` | actions on an order are logged |

- Run one spec: `npm run test:e2e -- captains` (or `test:e2e:watch -- captains` to watch it).
- Before running E2E:
  - The backend API and Reverb must be running locally on a **dev** database. The tests add captains,
    customers and orders.
  - `.env` needs `E2E_ADMIN_EMAIL` and `E2E_STAFF_EMAIL`: users that exist in the Clerk **dev**
    instance and in the backend users list. Sign-in uses Clerk's testing helpers, so no password or
    OTP is needed.
  - Run `npx playwright install chromium` once.
- A failed E2E run leaves a report: `npx playwright show-report`.

## API contract

The backend's `docs/openapi.yaml` is the source of truth. When it changes:

1. Copy it to `openapi.yaml` in this repo's root.
2. Run `npm run gen:api`.

Anything missing from the API goes to [BACKEND_REQUESTS.md](BACKEND_REQUESTS.md). The frontend never
works around it.

## Deploy and office setup

See [DEPLOYMENT.md](DEPLOYMENT.md): building and running on a normal server (Node + reverse proxy,
no Docker needed), the production variables, what the backend and Clerk need, and the office PC
printing setup.
