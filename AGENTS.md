# ShopLedger project instructions

These instructions apply only to this repository.

## Stack

- Node.js, CommonJS modules, Express 4, and `body-parser`.
- Browser UI uses static HTML, CSS, and vanilla JavaScript from `public/`.
- Application data is stored in `data/db.json` through `lib/store.js`.
- There is no database server or configured test framework.

## Module map

- `server.js`, `config.js`: Express setup, static files, route mounting, shop and runtime configuration.
- `public/`: browser UI (`index.html`, `css/style.css`, `js/app.js`).
- `routes/`: API handlers for products, orders, customers, and reports.
- `lib/`: order, pricing, tax, coupon, inventory, ledger, report, invoice, date, and JSON-store logic.
- `data/db.json`: products, orders, customers, settlements, IDs, and audit log.

## Commands

- `npm start`: starts the Express server (`node server.js`), on port 3000 by default.
- `npm test`: currently a placeholder that exits with “no test specified”; it does not run tests.
- `node --test`: run the in-memory tests in `test/` with Node's built-in test runner.

## Change rules

- Before changing behaviour, write characterization tests for the existing behaviour being changed.
- Change only the module the ticket is about. If the requested behaviour cannot be implemented within that module, stop and clarify scope before editing other modules.
- Tests must never read or write `data/db.json`; use isolated temporary data or stubs instead.
- Do not add dependencies.
