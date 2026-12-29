# Stockly — Frontend

Web app for **Stockly**, a multi-warehouse inventory management app with a 3D map of Bangkok and a 3D item viewer, built with React and TypeScript. The interface is in Thai.

The API lives in [stockly-be](https://github.com/PeerapatKunkid/stockly-be) (Go and PostgreSQL).

## Features

- **Dashboard** with totals, a 7-day chart, the most active items and a breakdown by category
- **Inventory** to add, edit and search items, record stock in and out, and transfer between warehouses
- **3D item viewer** you can rotate and zoom, using an uploaded `.glb` file or a built-in shape with the item's image as its label
- **Low-stock alerts** listing items at their reorder point, with a count in the menu
- **History** of every quantity change
- **Warehouses and map**, a 3D map of Bangkok by district where districts with warehouses are raised
- **CSV export** for items and history
- **Support page** that generates a PromptPay QR code in the browser

## Stack

| Part | Technology |
| --- | --- |
| UI | React 19, TypeScript 7 |
| Build | Vite 8 |
| Components / styling | MUI 9, Emotion |
| State and data fetching | Redux Toolkit, RTK Query |
| Routing | React Router 7 |
| 3D | three.js, React Three Fiber, drei |
| Animation | Motion |
| Testing | Vitest, Testing Library |

## Getting started

You need Node.js 22.12 or later, with [stockly-be](https://github.com/PeerapatKunkid/stockly-be) already running at `http://localhost:8080`.

```bash
git clone https://github.com/PeerapatKunkid/stockly-fe.git
cd stockly-fe

npm ci
npm run dev
```

Open the URL shown in the terminal (usually `http://localhost:5173`) and sign in with the demo account `admin` / `admin123`.

In development, Vite proxies `/api` and `/uploads` to the backend, so CORS is not an issue. A deployed version needs its own reverse proxy for these two paths.

### Environment variables

These are optional and only used by the support page. To set them, copy `.env.example` to `.env.local`.

| Name | Purpose |
| --- | --- |
| `VITE_PROMPTPAY_ID` | PromptPay ID (included in the bundle, so visitors can read it) |
| `VITE_PROMPTPAY_NAME` | Name shown under the QR code |

### Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Type-check and build to `dist/` |
| `npm run preview` | Preview the production build |
| `npm test` | Run the unit tests |
| `npm run test:watch` | Run the tests in watch mode |

## Project structure

```
src/
├── app/          Redux store and hooks
├── components/   shared components, including the 3D item viewer and animations
├── features/     pages, API endpoints and tests, grouped by feature
├── layouts/      page layout and navigation
├── services/     shared API client and token refresh
├── styles/       fonts and animations
├── test/         test helpers
└── types/        shared types
```

## Code highlights

- **Automatic token refresh:** the access token is kept in memory. When it expires, the app gets a new one and retries the original request. If several requests get a 401 at once, only one refresh is sent ([baseQueryWithReauth.ts](src/services/baseQueryWithReauth.ts), [refreshAccessToken.ts](src/services/refreshAccessToken.ts)).
- **A map without a map library:** district coordinates are converted directly into 3D shapes ([mapGeometry.ts](src/features/warehouses/mapGeometry.ts)).
- **PromptPay QR codes:** the EMVCo payload and CRC16 checksum are built from scratch ([promptpay.ts](src/features/donate/promptpay.ts)).

## Credits

- Bangkok district data: © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0
- Supermarket font: © Chatnarong Jingsuphatada
