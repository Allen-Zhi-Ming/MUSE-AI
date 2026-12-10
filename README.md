<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.
https://ai.studio/apps/8257abe6-b224-493e-9889-ece52a4b6964

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Copy `.env.example` to `.env.local`, select `MUSE_AI_PROVIDER`, and set only that provider's server-side API key.
3. Run the app:
   `npm run dev`

The localhost browser uses a labelled offline sandbox by default. The Electron app reads `.env.local`; the Vercel web app calls the server-only `/api/chat` Function. Never prefix AI keys with `VITE_` or expose them in browser code.

For Vercel, add `MUSE_AI_PROVIDER`, `MUSE_AI_MODEL`, and the selected provider key in Project Settings → Environment Variables for Preview and Production. A deployment is required after changing environment variables.
## Local dev notes

Use a clean install from `package-lock.json`:

```bash
npm ci --registry=https://registry.npmjs.org/ --loglevel=verbose
npm run dev
```

If port 3000 is already in use, the dev server will automatically try the next local port and print the actual URL.
You can also choose a port explicitly:

```bash
npm run dev -- --port 3001
```

If another Vite HMR WebSocket is causing conflicts, run without HMR:

```bash
npm run dev:no-hmr
```
