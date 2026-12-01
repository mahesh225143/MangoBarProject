# Mango Bar Backend (YouPI-PG Integration)

Node.js (`>= 22.13.0`) backend server using native `node:http`, `node:crypto`, and `node:sqlite` (`WAL` mode) to create payment sessions, verify signed `YouPI-PG` webhooks (`HMAC-SHA256`), and power the `/order-success` auto-redirect flow.

## Endpoints

- `GET /health` — Health check & active mode (`youpi_live` or `local_sandbox`)
- `POST /api/payments/create` — Creates an order in SQLite and calls `YouPI-PG` `POST /api/v1/payments` (when `YOUPI_MERCHANT_ID` is configured) or returns the local `/youpi-checkout/:orderId` sandbox URL
- `GET /api/payments/:orderId` — Polled by `/youpi-checkout/:orderId` and `/order-success` to check verified payment state
- `POST /api/youpi-webhook` — Verifies `X-Gateway-Signature` (`sha256=<hmac>`) over raw request bytes, deduplicates by `deliveryId`, and updates order status (`OBSERVED_SUCCESS`, `RECONCILED`, `FAILED`, `EXPIRED`, `CANCELLED`)
- `POST /api/payments/:orderId/simulate-webhook` — Fires a real HMAC-SHA256 signed webhook in `local_sandbox` mode for end-to-end testing without a live YouPI-PG instance

## Quickstart

```bash
cp .env.example .env
npm run dev
```

Run tests:

```bash
npm test
```
