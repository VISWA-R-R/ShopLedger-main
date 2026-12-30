# Repository Guidelines

## Project Structure & Module Organization

`server.js` serves the browser UI and mounts the Express routers. `config.js` contains shop settings, GST slabs and coupon rules. Put HTTP handlers in `routes/` and reusable business logic in `lib/`. Browser assets live in `public/`, including `public/js/app.js` and `public/css/style.css`. Tests live in `test/`, and `docs/architecture.svg` illustrates the request flow.

`data/db.json` is the local file-backed store. Use synthetic data for tests and keep customer records and private configuration out of commits.

## Build, Test, and Development Commands

- `npm install` installs the dependencies in `package.json`.
- `npm start` runs the server on port 3000 by default. Set `PORT` to override it. Use disposable data when exercising write endpoints.
- `node --test` runs the Node.js test suite. The `npm test` script is a placeholder that exits with an error.

There is no separate build step.

## Coding Style & Naming Conventions

Use two-space indentation, semicolons and single-quoted strings in JavaScript. Server modules use CommonJS `require()` and `exports`. Use camelCase for functions and variables and lowercase filenames for modules. Keep shared calculations in `lib/`. No formatter or linter is configured.

## Testing Guidelines

Use `node:test` and `node:assert/strict` in `test/*.test.js`. Give tests descriptive names and use in-memory fixtures. Prefix characterization tests with `CURRENT BEHAVIOUR:`. There is no configured coverage threshold. For billing changes, exercise mixed GST slabs and coupon caps. For inventory changes, compare `reserve()` and `release()` field usage. Run `node --test` before submitting.

## Commit & Pull Request Guidelines

Recent commits use short, imperative summaries, such as `Fix order date filtering and Khata settlements`. Keep each commit focused. In pull requests, describe the behavior changed, list tests run and link the relevant issue when available. Include screenshots for visible UI changes and call out changes to stored data.
