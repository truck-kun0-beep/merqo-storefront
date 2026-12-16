# Progress

## Completed
- Defined full API contract in [STOREFRONT_CONTRACT.md](STOREFRONT_CONTRACT.md)
- Configured Vite + React + TypeScript + Tailwind CSS v4 + Vitest + Testing Library + ESLint
- Created design tokens file `src/styles/tokens.css` and BDT / `20 Nov 2026` formatting helpers in `src/lib/format.ts`
- Built Zod schemas for every contract endpoint (`src/api/schemas.ts`) and typed API client (`src/api/client.ts`)
- Built dev-only mock layer (`src/mocks/`) gated by `import.meta.env.DEV && import.meta.env.VITE_STORE_MOCKS === '1'` with 40 footwear products, SVG placeholders, error simulations, and idempotent checkout

## In Progress
- Part 2: Storefront UI layout, pages, cart state, checkout, tracking, and tests

## Pending
- Vitest + Testing Library suite and production bundle mock-exclusion check
