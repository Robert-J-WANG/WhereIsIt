# WhereIsIt

A phone-first tool that helps shelf-stocking staff find where a product goes in a
store.

WhereIsIt is an independently developed portfolio project. It is designed around
one short task: scan a barcode, see the shelf location, and add or correct the
location when needed.

The store, layout, products and images are invented. The project does not use a
real store's information.

## Repository structure

- `web/`: React and TypeScript frontend
- `api/`: reserved for the Express and PostgreSQL backend
- `docs/`: project design and technical specification

## Run locally

Requirements: Node.js 24 and npm.

```bash
cd web
npm ci
npm run dev
```

## Quality checks

The browser tests need Chromium, which is installed once:

```bash
cd web
npx playwright install chromium
```

Run lint, unit tests, the production build and browser tests:

```bash
npm run check
```

## Documentation

- [Project design](docs/PROJECT_DESIGN.md)
- [Technical specification](docs/TECHNICAL_SPEC.md)
