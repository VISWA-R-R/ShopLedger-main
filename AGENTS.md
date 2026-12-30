# Repository Guidelines

## Project Structure & Module Organization

ShopLedger is a Node.js and Express point-of-sale application. `server.js` serves the browser UI and mounts the API routers. `config.js` holds shop settings, GST slabs and coupon rules. Keep HTTP handlers in `routes/` and reusable business logic in `lib/`. Browser assets live in `public/`, including `public/js/app.js` and `public/css/style.css`. Tests live in `test/` and the architecture diagram is in `docs/architecture.svg`.

`data/db.json` is the local file-backed store. Use synthetic data in tests and avoid committing customer records or private configuration values.

## Build, Test, and Development Commands

- `npm install` installs the dependencies listed in `package.json`.
- `npm start` runs `server.js` locally. The default port is 3000 unless `PORT` is set. Use disposable data when exercising write endpoints.
- `node --test` runs the Node.js test runner. The current `npm test` script is a placeholder that exits with an error.

There is no separate build step.

## Coding Style & Naming Conventions

Use two-space indentation, semicolons and single-quoted strings in JavaScript. Server modules use CommonJS `require()` and `exports`. Name functions and variables in camelCase and keep module filenames lowercase. Place calculations in `lib/` so checkout, invoices and reports can share them. No formatter or linter is configured.

## Testing Guidelines

Use `node:test` and `node:assert/strict` in `test/*.test.js`. Give tests descriptive names and construct inputs in memory. For billing changes, cover mixed GST slabs, coupon caps and rounding. Compare invoice figures with `pricing.computeTotals()` and run `node --test`.

## Commit & Pull Request Guidelines

The initial commit uses a short descriptive message. Continue with concise, imperative summaries. In pull requests, describe the behavior changed, list the tests run and link the relevant issue when available. Include screenshots for visible UI changes and call out any changes to stored data.
