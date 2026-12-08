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
