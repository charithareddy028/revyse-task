# Crypto Dashboard

A simple cryptocurrency dashboard built with **Remix + React + TypeScript**.
It shows a list of coins with live USD and BTC prices (from the **Coinbase API**),
and lets you search, drag to reorder, and toggle dark mode.

## Run with Docker (recommended)

```bash
docker build -t crypto-dashboard .
docker run -p 3000:3000 crypto-dashboard
```

Then open http://localhost:3000

## Run without Docker

Requires Node 20+.

```bash
npm install
npm run dev
```

Then open the URL printed in the terminal (default http://localhost:5173).

## Features

- Live USD + BTC prices for 10+ coins, fetched on the server (Remix `loader`).
- **Refresh** button (and optional 30s auto-refresh).
- **Search** by name or symbol.
- **Drag & drop** to reorder — order is saved to `localStorage`.
- **Dark / light** toggle, also saved to `localStorage`.
- Friendly error banner if Coinbase is unreachable.

## How it works

Coinbase's `/v2/exchange-rates?currency=USD` returns how many units of each
currency equal 1 USD. From one request we derive both prices:

- USD price = `1 / rates[symbol]`
- BTC price = `rates["BTC"] / rates[symbol]`

The math lives in `app/utils/rates.ts` (pure, unit-tested), and the server fetch
in `app/services/coinbase.server.ts`.

## Decisions & tradeoffs

- **Server-side fetch** via Remix loader so the page is populated on first paint
  and fetch logic stays off the client (`.server.ts` files).
- **Native HTML5 drag & drop** instead of a library — zero extra deps.
- **Order kept separate from data**: refresh keeps your custom order, just
  appends new coins and drops removed ones.
- **Static symbol → name map** (`app/data/coins.ts`) since Coinbase only returns
  symbols. Adding a coin is a one-line change.
- **Pure logic extracted** into `app/utils/` so it can be unit tested without
  network or React.

## Other scripts

```bash
npm run test       # unit tests (Vitest)
npm run typecheck  # TypeScript checks
npm run build      # production build
npm run start      # serve the production build
```
