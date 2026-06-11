# Quickstart: Shopping Journey — Cart, Profile, Checkout, Search (Feature 002)

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md)

This feature extends the existing `hortiexpress-web/` app (feature 001). No new
dependencies and no re-scaffolding — the workspace, Jest, and Playwright are already
configured.

## 1. Setup

```bash
cd hortiexpress-web
npm install   # only if node_modules is missing
npm start     # http://localhost:4200
```

## 2. Manual Verification by User Story

- **US1 — Cart**: add products on the Home, click the navbar cart → `/carrinho`;
  adjust +/−, remove, watch line subtotals/total/badge; empty the cart → empty state
  with "Voltar ao catálogo", no checkout button.
- **US2 — Checkout**: with items, "Finalizar compra" → `/checkout`; verify summary =
  cart, delivery data, PIX confirm → processing indicator → confirmation with order id,
  badge gone. Failure path: choose Cartão and use a card number ending in **0000**
  (e.g., `4111 1111 1111 0000`) → error + "Tentar novamente". Direct visit to
  `/checkout` with empty cart → empty-cart message only.
- **US3 — Search**: type "limao" in the navbar → grid shows "Limão siciliano";
  combine with a category tab; clear the term → category view restored; no match →
  "Nenhum produto encontrado".
- **US4 — Profile**: navbar account icon → `/perfil`; fields pre-filled; save invalid
  e-mail → field error; save valid changes → success message; open `/checkout` →
  delivery section shows the updated data.
- **US5 — Visual**: every view has no emojis and icons only on functional controls;
  footer socials are text links; hero tag has no icon; PDF export still works on Home.

## 3. Unit Tests (Jest — 100% required)

```bash
npm test
npx jest --coverage   # global threshold: 100% statements/branches/functions/lines
```

Tips established in this codebase: specs provide icons via
`TablerIconsProvider.pick(APP_ICONS)`; specs touching currency register `localePt`;
service mocks are plain objects with writable signals; CheckoutService specs use fake
timers (the processing delay is injectable).

## 4. End-to-End Tests (Playwright)

```bash
npm run e2e                 # all specs (starts ng serve automatically)
npx playwright test e2e/checkout.spec.ts   # single spec
```

New specs: `cart-management.spec.ts`, `checkout.spec.ts`, `search.spec.ts`,
`profile.spec.ts`. The five feature-001 specs (browse-catalog, category-filter,
add-to-cart, save-as-pdf, responsive) are **regression gates** — they must stay green.

## 5. Production Build & Run Gate (Constitution IV)

```bash
npm run build   # must stay within the 500 kB initial budget (new pages are lazy)
npm start
```

## 6. Documentation Gate (Constitution V)

Update `hortiexpress-web/README.md`: new routes (`/carrinho`, `/perfil`, `/checkout`),
search behavior, simulated payment contract (card ending `0000` fails
deterministically), and the formal visual identity note.
