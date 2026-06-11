# Phase 0 Research: Shopping Journey — Cart, Profile, Checkout, Search & Formal Visual

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md)

Decisions below consolidate the SPDD pre-analysis
(`spdd/analysis/GGQPA-XXX-202606111050-[Analysis]-cart-profile-checkout-search-flows.md`)
and REASONS Canvas
(`spdd/prompt/GGQPA-XXX-202606111100-[Feat]-frontend-cart-profile-checkout-search.md`).
There are no outstanding NEEDS CLARIFICATION items in the Technical Context.

## 1. Pages vs. Modals for Cart / Profile / Checkout

**Decision**: Dedicated routed pages (`/carrinho`, `/perfil`, `/checkout`) registered
with `loadComponent` (lazy), plus a `**` wildcard redirecting to `''`.

**Rationale**: Routed pages give testable URLs (simpler Playwright specs and direct
deep-link edge cases like "checkout with empty cart"), preserve the established
smart-page pattern, and keep the Home — and its `#site-shell` PDF capture — untouched.
Lazy loading keeps the initial bundle inside the existing 500 kB budget.

**Alternatives considered**: Modal/drawer overlays on the Home — rejected: state and
templates would pile onto HomePage, deep links and guard semantics get awkward, and e2e
assertions become more brittle.

## 2. Search Term Ownership

**Decision**: New `SearchService` (`providedIn: 'root'`) holding a `term` signal plus an
exported pure `normalizeText()` helper (lowercase + NFD + diacritic strip). Navbar emits
raw input; HomePage forwards to the service; `visibleProducts` composes category ∩ term.

**Rationale**: A root signal survives navigation, keeps Navbar dumb (output only),
is unit-testable in isolation, and matches every other piece of global state in the app.
Normalization as a pure exported function is trivially 100%-coverable and reusable.

**Alternatives considered**: Local HomePage state — rejected (term lost on navigation,
not reusable); extending `ProductService` — rejected (mixes static catalog data with
mutable UI state, against the existing service boundaries).

## 3. Cart Evolution & Monetary Totals

**Decision**: Evolve `CartService` in place: new `removeItem`, `decrementItem`, `clear`
mutations (immutable array updates, as today) and new computed projections
`lines: Signal<CartLine[]>` (joins each `CartItem` to its `Product` via injected
`ProductService`, computing `lineTotal`) and `totalPrice: Signal<number>`.
`CartItem`/`addItem`/`totalItemCount` remain unchanged.

**Rationale**: The join belongs in the service so CartPage and CheckoutPage share one
source of truth for lines/totals; computed signals keep it reactive and cheap at this
scale. Items referencing unknown products are skipped defensively (covered branch).

**Alternatives considered**: Joining in each page — rejected (duplicated logic, two
places to test); storing price inside `CartItem` — rejected (denormalizes mock data and
breaks the conservative "CartItem unchanged" constraint; prices freeze only in `Order`).

## 4. Simulated Payment Semantics

**Decision**: `CheckoutService` with state machine `IDLE → PROCESSING → SUCCESS | ERROR`
(string enum, mirroring `PdfExportState`), `lastOrder` signal, and
`finalizePayment(details): Promise<void>` that: no-ops while PROCESSING; errors
immediately on an empty cart; awaits an injectable ~1.2s delay; fails deterministically
when method is card and the number ends in `0000`; on success builds an immutable
`Order` (id `ped-<timestamp>`, frozen line prices, profile snapshot), clears the cart,
and sets SUCCESS. `reset()` returns to IDLE.

**Rationale**: Reuses the async-state UX pattern already validated by the PDF export
(disabled button + indicator + retry); the `…0000` trigger satisfies FR-016's
requirement for a documented deterministic failure path, making both Jest (fake timers)
and Playwright tests reliable without flakiness or network.

**Alternatives considered**: Instant synchronous resolution — rejected (no observable
processing state, weaker realism, untestable disabled-while-processing AC); random
failure rate — rejected (flaky tests, undocumentable behavior).

## 5. Forms Approach (first forms in the project)

**Decision**: Angular Reactive Forms with `NonNullableFormBuilder` for ProfilePage and
CheckoutPage; a shared dumb `FormField` wrapper (label + projected control + conditional
error line) standardizes layout and error display; errors render only after `touched`;
card fields gain/lose `required` validators dynamically on payment-method change.

**Rationale**: Reactive Forms give synchronous, unit-testable validity state (no
template-driven async quirks under Jest), typed values via the non-nullable builder, and
explicit validator manipulation for the Pix/card switch. The `FormField` wrapper is the
frontend analogue of the unified error-format norm.

**Alternatives considered**: Template-driven forms — rejected (harder to unit test,
implicit state); per-page bespoke field markup — rejected (inconsistent error UX,
duplicated SCSS).

## 6. Validation Rules (formats)

**Decision**: `email`: Angular `Validators.email` + required. `phone`: required +
pattern accepting `(DD) DDDDD-DDDD` / `(DD) DDDD-DDDD` or 10–11 plain digits.
`zipCode` (CEP): required + pattern `\d{5}-?\d{3}`. `fullName`: required, minLength 3.
`street`/`city`: required. Card: number 16 digits (spaces tolerated then stripped),
holder required, expiry `MM/AA` pattern with month 01–12, CVV 3–4 digits.

**Rationale**: Standard Brazilian formats, all client-side and format-only (no
verification possible without a backend); each rule maps to a specific pt-BR message
via the FormField error slot, satisfying FR-015/FR-019/SC-011.

**Alternatives considered**: Mask libraries (ngx-mask) — rejected: new dependency for
marginal gain at this scope; validation patterns suffice.

## 7. Formal Visual Identity & Icon Reduction

**Decision**: Token-level refresh in `_tokens.scss` (cool-neutral text colors, weights
400/600, `--shadow-card`, radius 8–10px) keeping brand green `#3a9a2e` as the single
accent; remove decorative icons — hero tag truck, "Ver todos" arrow, promo-strip icon
block, footer social icons (→ text links), navbar leaf logo (→ typographic "H"
monogram); keep functional icons only (search, cart, user, plus/minus/trash for cart
lines, PDF export); prune `core/icons.ts` accordingly. No emojis anywhere (product
photos are real images since feature 001's photo update).

**Rationale**: Directly implements FR-022/SC-014 with the smallest blast radius:
token + targeted SCSS/template edits, keeping stable class names so existing e2e
selectors survive (only icon-specific asserts are updated deliberately).

**Alternatives considered**: Dropping `angular-tabler-icons` entirely — rejected
(functional icons still needed; swap cost without benefit); full redesign/new design
system — rejected (out of scope; the mockup-derived layout stays).

## 8. Non-Regression Strategy

**Decision**: Treat the five existing Playwright specs plus the Jest 100% threshold as
hard gates after every implementation phase; e2e asserts tied to removed decorations
(e.g., navbar `readonly` search, footer icon aria-labels) are updated in the same task
that changes the UI, never loosened.

**Rationale**: FR-024/SC-013 forbid regressions; running the full suite per phase
(as in feature 001's checkpoints) catches breakage at the source.

**Alternatives considered**: One final verification pass only — rejected (debugging
accumulated breakage is costlier than per-phase gates).
