# Deployment: E.GO Delivery Admin Dashboard

This is for whoever puts the dashboard on the production server, plus the setup for the office
computer. No Docker is needed. (The [Dockerfile](Dockerfile) is still there if you ever want it.)

## What this app is

- A Next.js 16 app. It must run as a **Node.js process**: it cannot be uploaded as static files,
  because the Clerk sign-in proxy (`src/proxy.ts`) runs on every request.
- It talks to the separate Laravel backend (API + Reverb) from the browser. It has no database of
  its own.
- Build output is `standalone`: one folder you run with `node server.js`.

## Requirements

- **Node.js 22 LTS** (20 works too) and npm on the build machine and on the server.
- A domain or subdomain for the dashboard (for example `admin.example.com`), served over **HTTPS**.
- The backend already deployed and reachable over HTTPS, with Reverb over `wss`.
- A **production** Clerk instance (keys start with `pk_live_` / `sk_live_`, not `pk_test_`).

## 1. Environment variables

Copy [.env.example](.env.example) to `.env` and fill it in. Never commit `.env`.

| Variable | When it's used | Production value |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | build | the API's HTTPS origin, **without** `/api/v1` (e.g. `https://api.example.com`) |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | build | `pk_live_...` from the Clerk production instance |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` | build | `/sign-in` |
| `NEXT_PUBLIC_REVERB_APP_KEY` | build | same as the backend's `REVERB_APP_KEY` |
| `NEXT_PUBLIC_REVERB_HOST` | build | Reverb's public host (e.g. `ws.example.com` or the API host) |
| `NEXT_PUBLIC_REVERB_PORT` | build | usually `443` behind HTTPS |
| `NEXT_PUBLIC_REVERB_SCHEME` | build | `https` |
| `CLERK_SECRET_KEY` | **runtime** | `sk_live_...`. Server-only. **Never** add the `NEXT_PUBLIC_` prefix |

Important:

- Every `NEXT_PUBLIC_*` value is **baked into the JavaScript at build time** and is public.
  Changing any of them means **building again**. Editing `.env` on the server alone does nothing.
- A missing or invalid value makes the build fail with a clear message (`src/lib/env.ts`).
- `CLERK_SECRET_KEY` must be in the environment of the running process.

## 2. Build

On the server, or on any machine with the same OS and Node version:

```bash
npm ci
npm run build
```

Then assemble the folder that runs (Next does not copy these two by itself):

```bash
cp -r public .next/standalone/
cp -r .next/static .next/standalone/.next/
```

The folder `.next/standalone/` is now the whole app. Copy it to the server if you built
elsewhere. `node_modules` and the source code are not needed there.

## 3. Run

```bash
cd .next/standalone
PORT=3000 HOSTNAME=0.0.0.0 CLERK_SECRET_KEY=sk_live_... node server.js
```

Use `HOSTNAME=0.0.0.0`. With `127.0.0.1` the sign-in page failed with a 500 in testing,
because Next calls itself on `localhost` internally. Block port 3000 in the firewall, so only the
reverse proxy can reach it.

Keep it running and restart it on reboot or crash with your usual tool. Two examples:

- **PM2:** `pm2 start server.js --name ego-dashboard`, then `pm2 save` and `pm2 startup`.
  Put `PORT`, `HOSTNAME` and `CLERK_SECRET_KEY` in the PM2 environment.
- **systemd:** a service with `WorkingDirectory=.../.next/standalone`,
  `ExecStart=/usr/bin/node server.js`, `Restart=always` and an `EnvironmentFile=` holding the
  three variables.

## 4. Reverse proxy and HTTPS

Put Nginx (or Apache, or the panel's proxy) in front:

- Proxy the dashboard domain to `http://127.0.0.1:3000`.
- Forward `Host` and `X-Forwarded-Proto` / `X-Forwarded-For`. Clerk needs the real host and scheme.
- HTTPS is required: Clerk production cookies and `wss` do not work over plain HTTP.

Minimal Nginx example:

```nginx
server {
    server_name admin.example.com;
    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
    # listen 443 ssl; + certificates (e.g. certbot)
}
```

## 5. Outside this app

**Clerk dashboard (production instance):**

- Add the dashboard domain as the production domain, and complete the DNS records Clerk asks for.
- Email + password sign-in, with email verification code at sign-up.

**Backend (`delivery-system`):**

- `FRONTEND_URL` = the dashboard's origin (`https://admin.example.com`). This is used for CORS and
  for Reverb's allowed origins.
- The backend uses the **same** Clerk production instance to verify tokens.
- `POST /broadcasting/auth` accepts the `Authorization: Bearer` token.
- Reverb is reachable on the host, port and scheme given above (`wss`).
- Follow the backend's own `docs/DEPLOY_CHECKLIST.md`.

## 6. Check after deploying

1. Open the domain. It redirects to `/sign-in`, and the page is Arabic, right-to-left.
2. Sign in with a user the manager has added. The dashboard loads, so `/me` works.
3. A user who is not in the list sees the "no access" page, not an error.
4. The header shows no "غير متصل" warning, so Reverb is connected.
5. Create a test order on one PC: it appears on a second PC without refreshing, with the alert
   sound.
6. Print an invoice and download its PDF.

If step 2 fails with a network error, check `NEXT_PUBLIC_API_URL` and CORS (`FRONTEND_URL`).
If step 4 fails, check the Reverb variables and `wss`.

---

# Office computer (printing)

Do this once on each office PC that prints invoices.

1. **Printer:**
   - Install the 80mm thermal printer driver.
   - Set it as the **Windows default printer**.
   - In its preferences, use 80mm paper (roll) and **no margins**.
   - On the Xprinter XP-80C: **Printing Preferences → Paper Size = `80(72.1) x 3276 mm`**.
     With the default `80 x 210 mm`, every invoice feeds a long blank tail. If the driver has a
     top margin or "feed before print" option, set it to 0.
2. **Silent printing in Chrome:**
   - Create a desktop shortcut to Chrome.
   - In its properties, add this flag at the end of the Target field:

     ```
     "C:\Program Files\Google\Chrome\Application\chrome.exe" --kiosk-printing https://admin.example.com
     ```

   - Always open the dashboard from this shortcut. **Close every Chrome window first**, otherwise
     the flag is ignored.
3. **Test:**
   - Open an order, then use "طباعة الفاتورة". It should print straight away, with no dialog,
     at the right width.
   - Use "تنزيل PDF". It should download `فاتورة-N.pdf`. Staff send this file by WhatsApp
     manually.
4. **Alert sound:** after opening the dashboard, click "تفعيل صوت التنبيه" once. Browsers block
   sound until the page is clicked.

The app cannot change these settings itself. They belong to the computer.
