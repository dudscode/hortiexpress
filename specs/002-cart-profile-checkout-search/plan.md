# Implementation Plan: Shopping Journey — Cart, Profile, Simulated Checkout, Search & Formal Visual Identity

**Branch**: `002-cart-profile-checkout-search` | **Date**: 2026-06-11 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/002-cart-profile-checkout-search/spec.md`

## Summary

Extend the existing `hortiexpress-web/` Angular 17 storefront (feature 001) from a
read-only catalog into a complete client-side shopping journey: a dedicated, editable
cart view with BRL totals (FR-011–FR-013), a simulated checkout converting the cart into
an immutable confirmed order with Pix/card payment and deterministic failure path
(FR-014–FR-017), live accent-insensitive product search composed with the category
filter (FR-018), an editable single customer profile feeding checkout delivery data
(FR-019–FR-020), header navigation across the new routed pages (FR-021), and a formal
visual identity with icons restricted to functional controls (FR-022) — all without a
backend (FR-023) and without regressing feature 001 behavior or quality gates (FR-024).

## Technical Context

**Language/Version**: TypeScript 5.4 on Angular 17.3 (standalone components, signals —
existing workspace `hortiexpress-web/`, no NgModule).

**Primary Dependencies**: `@angular/router` (3 new lazy routes), `@angular/forms`
(Reactive Forms — first use in this project, for profile and checkout),
`angular-tabler-icons@3.1.0` (reduced to functional icons only), existing
`html2canvas`/`jspdf` (PDF export untouched). No new runtime dependencies.

**Storage**: N/A — all new state (cart lines, profile, orders, search term) is
in-memory via signal-based services (`providedIn: 'root'`), session-scoped by design
(FR-023; reload resets state — accepted in spec Assumptions).

**Testing**: Jest via `jest-preset-angular` (100% global coverage threshold already
enforced); Playwright e2e (existing `e2e/` setup with `webServer`); new e2e specs per
user story plus mandatory non-regression of the five existing specs.

**Target Platform**: Modern evergreen browsers, responsive 360px–1440px (unchanged
from feature 001).

**Project Type**: Web — single frontend Angular application (extension of the
feature-001 codebase; no backend).

**Performance Goals**: Search reflects keystrokes in under 1s (SC-010 — synchronous
in-memory filter over 9 products); full purchase journey completable in under 3 minutes
(SC-008); initial bundle stays within the existing 500 kB budget via `loadComponent`
lazy routes for the three new pages.

**Constraints**: 100% Jest coverage (Constitution II); `OnPush` + `input()`/`output()`
for all dumb components; all currency via `CurrencyPipe` `'BRL':'symbol':'1.2-2':'pt-BR'`;
no network calls (FR-023); `#site-shell`/PDF capture remains Home-only; deterministic
payment failure trigger (card number ending `0000`) as a testable contract (FR-016);
no emojis, icons only on functional controls (FR-022).

**Scale/Scope**: 3 new routed pages (cart, profile, checkout), 2 new dumb components
(`CartLineItem`, `FormField`), 3 new services (`SearchService`, `ProfileService`,
`CheckoutService`) + `CartService` evolution, 4 new model files, ~4 new e2e specs,
visual-refinement pass over 7 existing components and the token sheet.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Notes |
|-----------|--------|-------|
| I. Semantic Branching & Commits | PASS | Branch `002-cart-profile-checkout-search` follows the repo's sequential spec-kit convention (same justification recorded in plan 001). Conventional Commit per completed task; no commits on `main`; PR at the end. |
| II. Test Coverage Discipline with Jest | PASS | Every new/changed service, component, and page ships with a Jest spec in the same task; the global 100% threshold in `jest.config.ts` gates completion. Reactive Forms logic (validators, method switching) is unit-covered. |
| III. End-to-End Verification via Playwright MCP | PASS | New user-facing flows get dedicated Playwright specs (`cart-management`, `checkout`, `search`, `profile`); the five existing specs are regression gates (FR-024/SC-013). Authored/run via the Playwright CLI as in feature 001 (no MCP server available — deviation already documented in PR #001 context). |
| IV. Build & Run Verification Gate | PASS | Final phase re-runs `npm run build` (production, within budget thanks to lazy routes) and `npm start` before completion is declared. |
| V. Documentation as Part of Done | PASS | README gains the new routes/flows, the simulated-payment contract (card `…0000` fails), and search behavior. |

No unresolved violations — Complexity Tracking is not needed.

## Project Structure

### Documentation (this feature)

```text
specs/002-cart-profile-checkout-search/
├── plan.md              # This file (/speckit-plan command output)
├── research.md          # Phase 0 output (/speckit-plan command)
├── data-model.md        # Phase 1 output (/speckit-plan command)
├── quickstart.md        # Phase 1 output (/speckit-plan command)
├── contracts/           # Phase 1 output (/speckit-plan command)
│   ├── services.md
│   └── components.md
└── tasks.md             # Phase 2 output (/speckit-tasks command - NOT created here)
```

### Source Code (repository root)

```text
hortiexpress-web/                        # Existing Angular 17 app (feature 001) — extended
├── src/
│   ├── app/
│   │   ├── app.routes.ts                # + /carrinho, /perfil, /checkout (lazy), ** → ''
│   │   ├── pages/
│   │   │   ├── home/                    # UPDATED: search composition (SearchService)
│   │   │   ├── cart/                    # NEW: cart.page.ts/.scss/.spec.ts
│   │   │   ├── profile/                 # NEW: profile.page.ts/.scss/.spec.ts
│   │   │   └── checkout/                # NEW: checkout.page.ts/.scss/.spec.ts
│   │   ├── components/
│   │   │   ├── navbar/                  # UPDATED: functional search, routerLinks
│   │   │   ├── hero/                    # UPDATED: visual refinement (no truck icon)
│   │   │   ├── product-grid/            # UPDATED: visual refinement ("Ver todos" text)
│   │   │   ├── promo-strip/             # UPDATED: visual refinement (no icon block)
│   │   │   ├── footer/                  # UPDATED: social icons → text links
│   │   │   ├── cart-line-item/          # NEW: dumb cart row (qty controls, remove)
│   │   │   └── shared/
│   │   │       └── form-field/          # NEW: label+error field wrapper
│   │   └── core/
│   │       ├── icons.ts                 # UPDATED: functional icons only
│   │       ├── models/
│   │       │   ├── cart-line.model.ts   # NEW
│   │       │   ├── user-profile.model.ts# NEW
│   │       │   ├── order.model.ts       # NEW (Order, OrderItem, PaymentMethod, PaymentDetails)
│   │       │   └── checkout-state.model.ts # NEW
│   │       └── services/
│   │           ├── cart.service.ts      # UPDATED: remove/decrement/clear, lines, totalPrice
│   │           ├── search.service.ts    # NEW (+ normalizeText util)
│   │           ├── profile.service.ts   # NEW
│   │           └── checkout.service.ts  # NEW
│   └── styles/
│       └── _tokens.scss                 # UPDATED: formal palette/typography/shadow tokens
├── e2e/
│   ├── cart-management.spec.ts          # NEW (US1)
│   ├── checkout.spec.ts                 # NEW (US2)
│   ├── search.spec.ts                   # NEW (US3)
│   ├── profile.spec.ts                  # NEW (US4)
│   └── (5 existing specs)               # Regression gates — must stay green
└── (jest/playwright/angular config)     # Unchanged except where noted
```

**Structure Decision**: Same single-frontend layout as feature 001 — this feature
extends `hortiexpress-web/` in place. New pages live under `src/app/pages/`, new
presentational pieces under `src/app/components/`, and all new state under
`src/app/core/` — matching the smart/dumb + signal-services architecture already
established and tested.

## Complexity Tracking

*No Constitution Check violations — this section is intentionally empty.*
