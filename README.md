# Growth OS — Frontend

The founder portal and agency console for Growth OS. It has no dependencies: Node's built-in `http` module serves the single-page app and proxies `/api/*` to the backend, so no CORS setup is needed.

Start it with:

```powershell
npm start
```

Then open http://localhost:3000.

| Env | Default | Purpose |
|-----|---------|---------|
| `PORT` | `3000` | Port the portal listens on |
| `API_URL` | `http://127.0.0.1:8000` | Growth OS backend base URL |

## Deploy on Vercel

1. Deploy the backend first (see the Growth_OS_Backend README) and copy its URL.
2. In Vercel, go to **Add New → Project** and import **Growth_OS_Frontend**. Keep the defaults; `vercel.json` sets everything.
3. Under **Environment Variables**, add `API_URL` = your backend URL (for example `https://growth-os-backend.onrender.com`).
4. Click **Deploy**.

On Vercel, `public/` is served as static files and `api/proxy.js` forwards `/api/*` to `API_URL`, so the browser stays same-origin and the backend needs no CORS. Locally, `server.js` does the same job.

## Agency quick start

1. Sign in as **Agency** with the backend's `ADMIN_KEY`.
2. Open **AI model**, choose OpenRouter or Ollama, then click **Save & test**.
3. Open **All clients → New client**. Paste their link, pick their services, then click **Create client**.
4. Click **Copy invite** and send it to the founder. They confirm their brief once, and autopilot does the rest.

## Signing in

- **Founder:** paste your access key. The demo keys are in the backend's `data/demo_keys.json`. You see **Approvals**, **Calendar**, **Results** and **Brand**, and never agents or plumbing.
- **Agency:** paste the backend's `ADMIN_KEY`. You see all clients and **Setup** (services, cadence, guardrails, onboarding), plus **Strategy brief**, **Runs**, **Inbox**, **Calendar**, **Leads**, **Results** and **Quality** (eval and audit log). Turn on **View as founder** to preview the founder's screens.

## Files

| File | Contents |
|------|----------|
| `server.js` | Static file server and `/api` proxy |
| `public/index.html` | The page shell |
| `public/styles.css` | All styles |
| `public/app.js` | All of the UI |
| `api/proxy.js`, `vercel.json` | Vercel deployment: static `public/` plus the `/api` proxy to `API_URL` |
