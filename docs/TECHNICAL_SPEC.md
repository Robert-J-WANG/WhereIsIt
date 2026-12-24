# WhereIsIt Technical Specification

This document defines the approved technical design. It includes planned parts
and does not report progress.

## 1. Structure

```text
WhereIsIt/
├── .github/workflows/   # quality checks
├── docs/                # design, specification and learning notes
├── web/                 # frontend application
└── api/                 # backend application, added after the frontend stage
```

`web/` and `api/` each have their own `package.json`.

## 2. Stack

| Area              | Technology                                                            |
| ----------------- | --------------------------------------------------------------------- |
| Frontend          | React, strict TypeScript, Vite, Tailwind CSS, shadcn/ui, React Router |
| Data              | TanStack Query and Zod                                                |
| Scanning          | `barcode-detector`                                                    |
| Store map         | SVG                                                                   |
| Offline (planned) | `vite-plugin-pwa` and Dexie                                           |
| Backend (planned) | Node.js, Express and PostgreSQL                                       |
| Hosting (planned) | Docker Compose on AWS EC2, with photos in Amazon S3                   |
| Testing           | Vitest, React Testing Library and Playwright                          |

`barcode-detector` is used because iPhone browsers do not enable the native
barcode API by default.

## 3. Data flow

```text
page → TanStack Query → data function → invented data (later: Express API)
```

- Pages use data functions such as `getProduct(barcode)`. They never import the
  invented data directly, so the API can replace it without rewriting pages.
- Zod schemas define the data contracts, and TypeScript types come from them.
- Data is validated where it enters the application.
- During the frontend stage, changes stay in memory and are lost on reload.

## 4. Data rules

- A barcode is stored as text, because it can start with zero.
- Accepted barcodes have 8, 12 or 13 digits.
- Location records belong to a store ID, although only one store is supported.
- A product has one current location in a store. Updating it adds a record, and
  the newest record for that store and barcode is the current location.
- Aisle names are text and come from the store's aisle list.
- Photos belong to a location record, not directly to a product.
- The map marker is calculated from the location and is not stored.

## 5. Backend principles

- SQL is handwritten and parameterised, with a migration tool and no ORM.
- The server checks sign-in before any change.
- External product lookups run on the server and are saved, so each barcode is
  looked up only once.
- Open Food Facts data is kept in a separate table and shown with attribution.
- The frontend and API are served from one address.

## 6. Security

- Secrets stay in environment variables and are never committed.
- Only public values may use the `VITE_` prefix.
- Simulated sign-in is for the frontend stage only and provides no security.

## 7. Testing and delivery

- `npm run check` in `web/` runs lint, unit tests, build and browser tests.
- GitHub Actions runs the same check on each Pull Request to `main`.
- Changes reach `main` through a squash merge after the check passes.
- Deployment is added when the application is ready to publish.
- Current mobile and desktop browsers are supported.
