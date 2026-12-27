# ÖSIM-AI web application

Web client of the diploma project **Plant Disease AI**: photo of a leaf, diagnosis with a heatmap, advice with sources, history. React, TypeScript, Vite, installable as a PWA, in Kazakh, Russian and English.

The backend, the models and all project documents are in [Plant-Disease-Detection-api](https://github.com/shaminabd/Plant-Disease-Detection-api).

## Run

Node.js 22 or newer. First start the backend (`docker compose up` in the API repository), then:

```bash
npm install
npm run dev        # http://localhost:5173, requests to /api go to http://localhost:8000
```

`API_URL` changes the address of the backend for the development server. For a build on another domain set `VITE_API_URL` and add that domain to `CORS_ORIGINS` of the backend.

**On a phone:** the camera button works over the local network with `npm run dev -- --host`. Installing the app (PWA) needs HTTPS or `localhost`.

## Check

```bash
npm test           # Vitest: screens, errors, language files
npm run build      # type check and production build
npx playwright install chromium
LEAF=path/to/leaf.jpg npm run e2e   # whole scenario against the running backend, 360 px wide
```

## Structure

| Path | Content |
|---|---|
| `src/api.ts` | All requests to the backend and their types |
| `src/screens/` | Auth, Scan, Result, Advice, Guide, History, Account |
| `src/i18n/` | Texts in `kk.json`, `ru.json`, `en.json`. A test checks that the keys are the same |
| `src/ui.tsx` | Address routing, loading and error blocks, private photos |
| `tests/`, `e2e/` | Vitest and Playwright tests |

Not in this version: a manual check in Safari (NFR-13). Kazakh and Russian texts need a review by a native speaker.
