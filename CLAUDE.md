# Delivery System — Admin Dashboard (`delivery-frontend`)

Web admin dashboard for an errand-delivery office. Customers phone the office. Staff record the
order, assign a captain, print an 80mm invoice, and track captain balances.
Phase 1 is this dashboard only. The UI is Arabic (RTL). Code, comments and commits are English.

**Source of truth for the API:** the backend's `openapi.yaml` and Technical Design (TDD) §5.
**Rule:** never change an endpoint, field, error code or event name without agreeing with the
backend developer first.
**Missing endpoint, field or contract detail:** add it to `BACKEND_REQUESTS.md` (sent to the backend
developer) and wait. Never work around it.

## Domain at a glance

- Order states: `NEW`, `CAPTAIN_WITH`, `DELIVERED`, `CANCELLED`.
- Captain state is computed by the server: available / busy / full / absent. A captain can hold a
  configurable number of open orders (default 2, range 1 to 5). Captains are offered in queue
  order (longest waiting first).
- Money is an integer in the new Syrian pound. Captain balance includes partial payments and is
  computed by the server.
- Alerts: sound only for a new order in the queue. Orange "waiting" after 10 minutes, red "late"
  after 60 minutes.
- Invoice: thermal print from the browser. The PDF is made in the browser too (downloaded directly)
  and staff send it manually (WhatsApp). No public links are stored.

## Tech stack

| Area | Choice | Notes |
|---|---|---|
| Framework | Next.js (App Router) + TypeScript strict | used as a client app only (see below) |
| Styling | Tailwind CSS v4 | design tokens in `@theme` |
| UI primitives | Base UI | imported **only** inside `components/ui` |
| Icons | Lucide (`lucide-react`) | |
| Forms | react-hook-form + zod | |
| Server state | TanStack Query | |
| HTTP | axios, one instance | |
| API types | openapi-typescript | generated from the backend `openapi.yaml` |
| Auth | Clerk (`@clerk/nextjs`) | email + password, OTP at registration only. Check current Clerk docs for setup |
| Real-time | laravel-echo + pusher-js | client for the backend's Reverb server |
| Compiler | React Compiler | no manual `useMemo` / `useCallback` / `memo` |
| Font | IBM Plex Sans Arabic via `next/font/google` | self-hosted at build time, loaded once in `app/layout.tsx` |
| Charts | Recharts | stats screen only. Imported **only** inside `components/ui/charts`. Reports stay tables + server Excel |

### Next.js is used as a client app only

The API is a separate backend. So: **no Server Actions, no Route Handlers (`app/api`), no server-side
data fetching, no `fetch` in Server Components.** All data goes through the axios layers.
Every page that touches data starts with `'use client'`. Echo is created inside `useEffect`
(there is no `window` on the server).

## Commands

```bash
npm run dev         # dev server
npm run build       # production build
npm run start       # run the production build
npm run lint
npm run typecheck
npm run gen:api     # regenerate lib/api/schema.d.ts from openapi.yaml
```

## Project structure

```
src/
├── app/                              # Next routes. Pages are thin: they import screens from features
│   ├── layout.tsx                    # <html dir="rtl">, font, providers
│   ├── providers.tsx                 # Clerk, QueryClient, setTokenGetter, Echo
│   ├── sign-in/page.tsx              # our own screens on Clerk hooks (features/auth)
│   ├── sign-up/page.tsx
│   └── (dashboard)/
│       ├── layout.tsx                # /me gate, sidebar, no-access screen, route guard
│       ├── page.tsx                  # dashboard
│       ├── orders/page.tsx
│       ├── orders/[id]/page.tsx
│       └── ...                       # one folder per section
├── features/
│   ├── auth/
│   ├── dashboard/
│   ├── orders/
│   │   ├── screens/
│   │   ├── components/
│   │   ├── invoice/                  # 80mm invoice + its print stylesheet
│   │   ├── services.ts               # typed API functions, no React
│   │   ├── hooks.ts                  # useQuery / useMutation wrappers
│   │   ├── schemas.ts                # zod
│   │   └── keys.ts                   # query keys
│   ├── customers/
│   ├── captains/
│   ├── accounting/
│   ├── reports/
│   ├── settings/
│   ├── users/
│   └── activity-log/                 # every feature follows the same layout as orders
├── components/
│   ├── ui/                           # reusable primitives (Base UI lives only here)
│   └── layout/                       # sidebar, header, page shell
├── lib/
│   ├── api/
│   │   ├── client.ts                 # the single axios instance
│   │   ├── errors.ts                 # ApiError, applyFieldErrors
│   │   ├── schema.d.ts               # GENERATED, never edit
│   │   └── types.ts                  # short aliases over schema.d.ts
│   ├── auth/                         # useMe, usePermission, <Can>
│   ├── realtime/
│   │   ├── echo.ts
│   │   └── events.ts                 # event name -> query keys to invalidate
│   ├── env.ts                        # validated env variables
│   ├── format.ts                     # money, phone, time, work day
│   ├── cn.ts
│   └── query-client.ts
├── config/navigation.ts              # sidebar items with allowed roles
├── styles/globals.css                # Tailwind + @theme tokens
└── proxy.ts                          # Clerk sign-in protection (Next 16 name for middleware.ts)
tests/                                # all tests: unit/, components/ (Vitest), e2e/ (Playwright), helpers/
```

### Code conventions

TypeScript strict, no `any`. Components in `PascalCase.tsx`, everything else `kebab-case`.
UI text is Arabic. Identifiers, comments and commit messages are English.

## The five layers (mandatory in every feature)

1. **Shared error handler** (`lib/api/errors.ts`): turns an axios error into
   `ApiError { status, code, message, fields }`.
2. **Single axios instance** (`lib/api/client.ts`): `baseURL = NEXT_PUBLIC_API_URL + '/api/v1'`,
   `Accept: application/json`, Clerk token attached before every request.
3. **Service** (`features/*/services.ts`): pure typed functions that return `data`.
   No React, no Query.
4. **Hook** (`features/*/hooks.ts`): wraps the service in `useQuery` / `useMutation`
   and owns invalidation.
5. **Usage**: components **always** call the hook, never the service or axios.

### Token without an instance per render

```ts
// lib/api/client.ts
let tokenGetter: (() => Promise<string | null>) | null = null;
export const setTokenGetter = (fn: typeof tokenGetter) => { tokenGetter = fn; };

export const api = axios.create({
  baseURL: `${env.NEXT_PUBLIC_API_URL}/api/v1`,
  headers: { Accept: 'application/json' },
});

api.interceptors.request.use(async (config) => {
  const token = await tokenGetter?.();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
```

`providers.tsx` calls `setTokenGetter(getToken)` from Clerk's `useAuth()` once.

### Lists

Page-based, not cursor: `?page=1`, 25 per page. Response:
`{ data: [...], meta: { current_page, last_page, total } }`.
Use `useQuery` with `placeholderData: keepPreviousData`. Filters and page live in the URL
(`searchParams`) and are part of the query key.

### Mutations

After any mutation, invalidate the affected list and detail, plus `dashboard`
(counters, waiting list and captain board change). Real-time events do the same for changes made
on other devices (see Real-time).

## Auth and permissions

### Sign-in (Clerk)

- Email + password on **our own screens** (`features/auth`) built on Clerk's hooks (`useSignIn`,
  `useSignUp`). No Clerk UI components anywhere. OTP is part of registration (and Clerk's
  new-device check). Clerk's English error messages are mapped to Arabic in
  `features/auth/clerk-errors.ts` (Clerk errors only; API errors keep the server message).
- No custom login logic, no token storage by us, no cookies.
- `providers.tsx` wraps the app with `ClerkProvider`, then calls `setTokenGetter(getToken)` once.
- Signed-out users are redirected to sign-in by the Clerk proxy (`proxy.ts`). Every route except sign-in
  is protected.

### Accounts

- A manager adds users from the `users` screen: **email + role** (name optional).
  This is only a permission record. It creates nothing in Clerk.
- The employee then signs up in Clerk himself (email + password, OTP at registration).
  Sign-up in Clerk is open. **Access is decided by `GET /me`**, not by Clerk.
- Email not in the list, or deactivated: `/me` returns **403** (see below).

The `users` screen does: list, add (email + role), change role, activate / deactivate.
There is no password field anywhere in our app.

### The first request: `GET /me`

After sign-in, the **first** request is `GET /api/v1/me`. Nothing renders before it resolves.
It returns a flat object (no `data` wrapper): `{ id, name, email, role, permissions }`.
`role` is `admin` (manager) or `staff` (employee). `permissions` is the server matrix (SRS §4.2).

- **403** from `/me` shows a full-screen **no-access page** with the server `message` and a
  sign-out button. Do not retry, do not toast. Two codes: `ACCOUNT_NOT_AUTHORIZED` and
  `ACCOUNT_INACTIVE`. The same codes on any later request (account deactivated mid-session)
  refetch `/me`, so the same page shows (`lib/query-client.ts`).
- `role` and `permissions` live in one `useMe()` query. Never copy them to another store or
  `localStorage`.
- A **401** or network error from `/me` shows an error screen (server message, retry, sign out),
  never an automatic sign-out: a token the API rejects would loop back to sign-in.

### Two roles

| Role | Sees |
|---|---|
| `admin` | everything |
| `staff` | dashboard, orders, customers, captains board. **No** accounting, reports, settings, users, activity log |

The UI never decides this from the role: it reads `permissions`. If they disagree, the server wins.

### Two kinds of checks

1. **Screen level (by permission):** `config/navigation.ts` has an optional `permission` per item.
   The sidebar filters by it, and `(dashboard)/layout.tsx` shows the forbidden screen for a route
   whose permission is missing. Hiding a link is never enough on its own, the route is guarded too.
   The Clerk proxy (`proxy.ts`) cannot check this, because permissions come from our backend.
2. **Action level (by the server):** every order detail comes with an `actions` object of booleans
   (`assign`, `reassign`, `unassign`, `deliver`, `edit`, `edit_fee`, `edit_share`, `print`,
   `download_pdf`, `whatsapp_captain`, `cancel`, `reopen`). Buttons render from it only.
   **Never rebuild business rules on the client** ("if status is NEW and captain is free...").

```tsx
const { can } = usePermission();          // can('accounting.manage')
<Can permission="accounting.manage">...</Can>   // hides UI the user may not use
{order.actions.cancel && <CancelButton />}   // order actions
```

### The server always has the last word

Hidden UI is a convenience, not security. If a hidden action gets through anyway, the backend
answers 403 and the error handler shows a toast (see Errors). A 403 never logs the user out.

## Errors

| Status | Body | UI |
|---|---|---|
| 422 | `{ message, errors: { field: [..] } }` | `applyFieldErrors(error, form.setError)` puts each message next to its field |
| 409 | `{ code, message }` | business-rule rejection: behavior per code, see table |
| 403 | `{ message }` | Toast "دورك لا يسمح بهذه العملية" (except `/me`, see Auth) |
| 401 | | token refresh failed: go to sign-in |
| 5xx / network | | Toast "تعذّر الاتصال بالخادم" + retry |

The `message` on 409 and 422 is Arabic and ready to show, by contract (TDD §5.2).
**Never show an English or raw server message,
and never keep a second message table in the frontend.** If a code arrives without a message,
tell the backend developer.

### Behavior per code

| code | UI behavior |
|---|---|
| `CAPTAIN_LIMIT_REACHED` | keep the assign dialog / form open, error under the captain field, refetch `captains/selectable` |
| `CAPTAIN_ABSENT` / `CAPTAIN_INACTIVE` | same: keep it open and refetch the selectable list |
| `CAPTAIN_BUSY_CONFIRM_REQUIRED` | confirm dialog with the captain's current orders (`context.current_orders`), then resend with `confirm_busy: true` |
| `INVALID_TRANSITION` / `ORDER_FINAL` | toast + refetch the order (someone else changed it) |
| `STALE_ORDER` | banner "عُدّل الطلب من جهاز آخر" with a Refresh button. Do not overwrite the form |
| `ORDER_LOCKED` | toast + refetch (the order is locked by a payment) |
| `SHARE_GREATER_THAN_FEE` | error under the fee / share field |
| `CUSTOMER_NOT_FOUND` | only from `customers/lookup`: not an error, show the new-customer fields |
| `ORDER_HAS_NO_CAPTAIN` | toast + refetch (invoice) |
| `TOO_MANY_REQUESTS` | quick search only: a quiet line under the field, no toast |
| `PAYMENT_EXCEEDS_BALANCE` | error under the amount field, refetch balance |
| `PAYMENT_NOT_LAST` / `NO_PAYMENT_TO_CANCEL` | toast + refetch payments |
| `LAST_MANAGER` / `SELF_DEACTIVATION` | toast, nothing else |
| `LAST_ACTIVE_ADMIN` | toast, nothing else (users screen) |
| `MOBILE_TAKEN` | error under the mobile field, plus a link to the existing customer (`context.customer_id`) |
| `CAPTAIN_MOBILE_TAKEN` | error under the mobile field |
| `CAPTAIN_HAS_OPEN_ORDER` / `CAPTAIN_ALREADY_ABSENT` / `CAPTAIN_NOT_ABSENT` | toast + refetch captains |
| `ACCOUNT_NOT_AUTHORIZED` / `ACCOUNT_INACTIVE` | only from `/me`: no-access page (see Auth) |

Unknown code: show `message` if present, else a generic Arabic toast.

## Real-time

`laravel-echo` + `pusher-js`, configured once in `lib/realtime/echo.ts`.
Channels: `private-office` (everything the office sees) and `private-user.{id}` (per user).
The event list and payloads are in TDD §6 and `openapi.yaml`. Do not invent event names.

### Auth for private channels

Channel auth must carry the Clerk token. Clerk tokens are short-lived, so use a custom
`authorizer` that asks for a fresh token each time instead of a fixed header:

```ts
// lib/realtime/echo.ts (shape only)
authorizer: (channel) => ({
  authorize: async (socketId, callback) => {
    try {
      const token = await getToken();
      const res = await fetch(`${env.NEXT_PUBLIC_API_URL}/broadcasting/auth`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ socket_id: socketId, channel_name: channel.name }),
      });
      if (!res.ok) return callback(new Error(`Channel auth failed: ${res.status}`), null);
      callback(null, await res.json());
    } catch (e) { callback(e as Error, null); }
  },
}),
```

Connect only after `/me` succeeds. Disconnect on sign-out.

### Rules

1. **An event never carries data to render.** It only tells us something changed. The handler
   calls `queryClient.invalidateQueries` for the affected keys (list, detail, `dashboard`,
   `captains/board`). The server stays the single source of truth.
2. **One place for listeners:** `lib/realtime/events.ts` maps event name to keys to invalidate.
   Components never subscribe to Echo directly.
3. **Reconnect means refetch.** On reconnect, invalidate `dashboard` and the open list, because
   events may have been missed while offline.
4. **Show connection state.** A small indicator in the header when disconnected
   ("غير متصل، قد لا تظهر الطلبات الجديدة فوراً"). The office must never trust a silent dead socket.
5. **Sound:** only for a **new order in the queue**. Not for updates, not for the user's own
   actions. Browsers block audio until the user interacts, so the app asks for one click at start
   ("تفعيل صوت التنبيه").
6. **Waiting / late colors** (orange at 10 min, red at 60 min) are computed from the server
   timestamp against a server-time offset taken from the API response, not from the PC clock.

## Display and data rules

All formatting lives in `lib/format.ts`. Components never format by hand.

- **Money:** integer, **new Syrian pound only**. Never floats, never decimals. Always
  `formatMoney(n)` (thousands separators). The old-currency equivalent is a display help only,
  computed in one function in `format.ts` and never sent to the server.
- **Digits:** Western (0-9) everywhere: tables, invoice and Excel.
- **Phone:** the server stores `09XXXXXXXX`. Display and search use the same form. The input
  accepts `+963...` / `00963...` / spaces and normalizes with `normalizePhone()` before submit.
  The validation rule lives in `schemas.ts` (zod).
- **Time:** shown in **Asia/Damascus**, **12-hour** format with صباحاً / مساءً. The server sends
  ISO strings. Never use `new Date()` for business logic (see the server-time offset in Real-time).
- **Work day:** the day starts at **06:00**. The server sends `work_day` on each record and in
  dashboard / report responses. The frontend **never derives** the work day from a timestamp.
  "Today" in filters means the server's current `work_day`.
- **Order number:** permanent and sequential (starts at 1000). Display as is, never reformat or pad.
- **Create requests:** every create (order, payment) sends a `client_uuid` generated **once when
  the form opens**, not on each click. Double clicks and retries reuse the same one.
- **Edit conflicts:** every edit sends back the `updated_at` it loaded. A `409 STALE_ORDER` is
  handled as in Errors.
- **Language and direction:** UI is Arabic, `dir="rtl"`.
- **Invoice:** data from `GET /orders/{id}/invoice`. Print and PDF both call
  `POST /orders/{id}/prints` (`type: print | pdf`). Both render the invoice component in a hidden
  iframe (`InvoicePrintFrame`) with its own 80mm stylesheet. Print opens the print dialog with the
  page sized to the invoice. PDF draws the invoice with `html2canvas-pro` and saves a one-page 80mm
  file with `jspdf`, both loaded on demand and used only there (BACKEND_REQUESTS #13: no server
  PDF). No public links.

## Design

Font and colors are approved, but nothing visual is hardcoded:
changing the look later must mean editing `styles/globals.css` only.

- **Tokens only:** colors, radius, spacing and font live in `@theme` (Tailwind v4) in
  `styles/globals.css`. No hex values, no arbitrary colors (`bg-[#...]`), no inline styles.
- **Semantic names, not color names:** `--color-primary`, `--color-danger`, `--color-surface`...
  and one token per order status (`new`, `with-captain`, `delivered`, `cancelled`) and per alert
  level (`waiting` = orange, `late` = red). One `StatusBadge` component uses them. No screen
  colors a status by itself.
- **Font:** one token `--font-sans` (IBM Plex Sans Arabic). The font is loaded in one place only (`app/layout.tsx`).
- **RTL first:** `dir="rtl"` on `<html>`. Use logical utilities (`ms-`, `me-`, `ps-`, `pe-`,
  `start-`, `end-`, `text-start`), never `left` / `right` / `ml-` / `mr-`.
- **Components:** everything reusable is in `components/ui`. Base UI is imported **only** there.
  Feature code imports from `components/ui`. Icons: Lucide (`lucide-react`) only.
- **Invoice:** its own print stylesheet, 80mm width, black on white, no tokens from the app theme.
  It must look the same whatever the app design becomes.
- **No UI library on top** (no shadcn, MUI, Ant). If a component is missing, build it in
  `components/ui`.
- **Brand data:** the office is **E.GO Delivery** (yellow on black). Its colors live in the tokens and
  its logo is the `Logo` component in `components/ui` (an approximation until the client sends the
  original vector). This is the default only: a name / logo returned by `GET /settings` wins.

## Environment and deployment

### Variables (`.env.example` is committed, `.env` never)

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_API_URL` | backend origin, without `/api/v1` |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk publishable key |
| `NEXT_PUBLIC_REVERB_APP_KEY` | Reverb app key |
| `NEXT_PUBLIC_REVERB_HOST` / `_PORT` / `_SCHEME` | Reverb connection |

- Everything with `NEXT_PUBLIC_` ends up **public inside the built JS**. Only public keys go
  here. No secrets, ever. A server-only key (e.g. Clerk's secret key, if the proxy needs it)
  never gets the `NEXT_PUBLIC_` prefix.
- These values are baked at **build time**. Changing the API URL means rebuilding.
- Read them only through `lib/env.ts` (validated with zod at startup). No `process.env` anywhere
  else. A missing variable fails loudly at startup, not on the first request.
- Clerk has separate dev and production instances, so separate keys per environment.

### Build and run

- `output: 'standalone'` in `next.config`. The `Dockerfile` lives in this repo: a multi-stage
  build that ends with `node server.js`.

### Office PC (printing)

Thermal invoices print silently only if Chrome runs with `--kiosk-printing` and the 80mm printer
is the default printer. This is a setup step for the office computer, written in the handover
notes. The app cannot do it.

## Build order

1. **Setup:** Next + Tailwind tokens, Clerk, the five layers, types from `openapi.yaml`.
   `lib/api/schema.d.ts` is never written by hand or as a stub: it is generated with
   `npm run gen:api` only once the real `openapi.yaml` is in the repo root.
2. **Auth shell:** sign-in, `/me` gate, sidebar by permission, no-access screen.
3. **Captains:** list, add, absence toggle, board.
4. **Customers:** list, search by phone, add.
5. **Orders:** new order, assign / reject, delivered, cancel, edit, details.
6. **Dashboard:** queue, counters, captain board, real-time and alert sound.
7. **Invoice:** 80mm print and PDF download.
8. **Accounting:** captain balances, payments, cancel last payment.
9. **Reports** and Excel export.
10. **Settings, Users, Activity log.**

Until the backend is ready, build against the contract in TDD §5 and keep mock data inside
`services.ts` only, so switching to the real API touches nothing else.

## Never do this

- Call axios / `fetch` inside a component. Always the hook.
- Write API types by hand. They come from `lib/api/schema.d.ts`.
- Rebuild business rules on the client. Order buttons come from `actions`.
- Use floats for money, or format money / phone / time outside `lib/format.ts`.
- Hardcode a color, or use `left` / `right` / `ml-` / `mr-` classes.
- Add `useMemo` / `useCallback` / `memo` (React Compiler handles it).
- Show an English or raw server message.
- Store role or token in `localStorage`.
- Use `any`.
- Use Server Actions or Route Handlers, or add another UI library. Import Recharts outside `components/ui/charts`.
- Change an endpoint, field, error code or event without agreeing with the backend developer.
- Work around a missing endpoint or field (borrowing data from another endpoint, deriving it on
  the client). Report it to the backend developer instead.
