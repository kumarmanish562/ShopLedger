# ShopLedger

## Stack
- Node.js application using Express 4 and body-parser for JSON request parsing.
- Browser UI is static HTML, CSS, and JavaScript in `public/`.
- Application data is read from and written to `data/db.json` by `lib/store.js`.

## Module map
- `routes/products.js` — serves products and active coupons.
- `routes/orders.js` — lists, reads, creates, and cancels orders.
- `routes/customers.js` — lists customers and records Khata settlements.
- `routes/reports.js` — dashboard, GST reconciliation, pricing preview, and admin export endpoints.
- `lib/tax.js` — resolves GST rates and splits tax into CGST and SGST.
- `lib/store.js` — reads, writes, initializes, and appends audit entries to the JSON store.
- `lib/pricing.js` — computes subtotals, coupon discounts, line taxes, and order totals.
- `lib/coupons.js` — normalizes, validates, calculates, and lists coupons.
- `lib/orders.js` — adds, finds, cancels, and filters orders.
- `lib/inventory.js` — finds products, checks stock, adjusts stock, and summarizes inventory.
- `lib/ledger.js` — reads customer balances, charges Khata orders, reverses debits, and records settlements.
- `lib/invoice.js` — computes invoice figures and renders printable invoice HTML.
- `lib/reports.js` — computes dashboard summaries and compares invoice figures with saved order totals.
- `lib/dates.js` — formats today's date, normalizes date keys, and derives fiscal years.

## Commands
- Start the app: `node server.js` (also available as `npm start`).
- Run tests: `node --test`. The package's `npm test` script is a placeholder that exits with an error.

## Rules
1. Write characterization tests before changing behaviour.
2. Change only the module(s) the ticket is about.
3. Tests never read or write `data/db.json`; they use in-memory data.
4. Add no dependencies.
5. Make the smallest fix that works.

## Current ticket
- Invoice total and GST breakdown do not match what the customer was billed.
- Allowed files: `lib/invoice.js` (`lib/tax.js` only if truly needed).
