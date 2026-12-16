# Progress

## Completed
- **Contract & Scaffold**: Defined full `/store/v1/{storeSlug}` contract in [STOREFRONT_CONTRACT.md](STOREFRONT_CONTRACT.md) and initialized standalone Vite + React + TypeScript + Tailwind CSS v4 + React Router + TanStack Query + Zod + Vitest project.
- **Part 1 (API Client & Dev Mocks)**:
  - Single-file design tokens in `src/styles/tokens.css`
  - Formatting helpers in `src/lib/format.ts` (`৳1,250` BDT currency, `20 Nov 2026` dates, Bangladeshi phone validation)
  - Zod schemas (`src/api/schemas.ts`) and typed client (`src/api/client.ts`) with friendly contract mismatch errors and RFC 7807 Problem JSON parsing
  - Dev-only mock layer (`src/mocks/`) gated by `import.meta.env.DEV && import.meta.env.VITE_STORE_MOCKS === '1'` (hard-stripped from production builds) with 40 footwear products across 6 categories, inline SVG placeholders, reviews, seeded orders, and error simulations
- **Part 2 (Storefront UI, Flows & Tests)**:
  - Layout: skip link, rotating announcement bar, sticky header with debounced search suggestions, cart drawer, responsive footer, and policy pages
  - Pages: Home (hero slider, category tiles, 3 section carousels, promo banners), Collections & Search (URL-synced filters, sort, facets, pagination, skeletons, empty/error states), Product Detail (gallery, size selector with sold-out disabled, SKU display, `maxQuantity` stepper, Add to cart & Buy it now, plain-text accordions, size chart, reviews + pending-approval submission, related products), Cart, Checkout (Bangladeshi phone validation, bKash/Nagad instructions & required TrxID, idempotency key reused on retry, Turnstile placeholder), Order Success, and Order Tracking timeline
  - Verification: `npm run lint`, `npm run typecheck`, `npm test` (5 files / 12 tests including production bundle mock-exclusion scan), and `npm run build` all pass cleanly.

## Pending
- Connect to live Merqo Store backend when endpoints are implemented (`VITE_STORE_API_BASE`, `VITE_STORE_SLUG`, `VITE_STORE_MOCKS=0`).
