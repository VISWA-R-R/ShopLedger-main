# ShopLedger project guide

## Layout

- `server.js` mounts Express routers, serves `public/`, and renders printable invoices.
- `config.js` contains shop details, GST slabs, coupon rules and defaults.
- `routes/` contains products, orders, customers and reports endpoints.
- `lib/` contains pricing, tax, coupons, inventory, orders, ledger, invoice, reports, dates and storage logic.
- `public/` contains the HTML, CSS and browser JavaScript.
- `data/db.json` is the file-backed data store. `lib/store.js` reads and writes it.
- `docs/architecture.svg` shows the module layout and order flow.

## Working on billing

- Follow `routes/orders.js` through `lib/pricing.js`, `lib/tax.js`, `lib/coupons.js`, `lib/ledger.js`, `lib/inventory.js` and `lib/orders.js`.
- Checkout and printable invoices currently calculate figures independently. Check both paths and the GST reconciliation report when changing billing behavior.
- Checkout applies discounts before line-level GST. The invoice currently recomputes GST and discounts using different rules.
- Order placement changes stock and may update a Khata balance before saving the order. Review cancellation behavior alongside changes to these fields.
- Treat `data/db.json` as persistent shop data. Avoid changing it during routine code edits.

## Commands and verification

- `package.json` defines `npm start` for running the server. Run it only when permitted and with appropriate data.
- The test script is a placeholder that exits with an error. No automated test suite is defined there.
- For billing changes, compare stored totals with `invoice.computeInvoiceFigures()` using mixed GST slabs, capped coupons and rounding-sensitive quantities.
- Respect any read-only or execution restrictions in the current task.
