---

description: "Task list for Shopping Journey — Cart, Profile, Simulated Checkout, Search & Formal Visual Identity"
---

# Tasks: Shopping Journey — Cart, Profile, Simulated Checkout, Search & Formal Visual Identity

**Input**: Design documents from `/specs/002-cart-profile-checkout-search/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/), [quickstart.md](./quickstart.md)

**Tests**: Jest unit tests (100% coverage, Constitution Principle II) and Playwright e2e
tests (Constitution Principle III) are mandated by `.specify/memory/constitution.md` and
are therefore included for every artifact and user story. The five feature-001 e2e specs
are non-regression gates (FR-024/SC-013).

**Organization**: Tasks are grouped by user story (US1–US5, per spec.md priorities
P1–P5). All services live in Phase 2 (Foundational) because checkout (US2) consumes
cart (US1-domain) and profile (US4-domain) state — pages and e2e specs remain
independently testable per story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1–US5)
- All paths are relative to the repository root; the application lives in
  `hortiexpress-web/` (existing feature-001 workspace — no re-scaffolding).

---

## Phase 1: Setup (Baseline)

**Purpose**: Establish a verified green baseline before touching code.

- [ ] T001 Run the full quality baseline in `hortiexpress-web/`: `npx jest --coverage`
      (must report 100% on all metrics), `npx playwright test` (16 e2e passing), and
      `npm run build` (no errors, initial bundle within budget). Abort and fix the
      environment if any gate is red before starting feature work.

**Checkpoint**: Feature-001 suites green — safe to extend.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Models, signal services, shared form/navigation infrastructure used by
every user story.

**⚠️ CRITICAL**: No user story page work can begin until this phase is complete.

- [ ] T002 [P] Create `CartLine` projection model in
      `hortiexpress-web/src/app/core/models/cart-line.model.ts` per
      [data-model.md](./data-model.md) "CartLine".
- [ ] T003 [P] Create `UserProfile` model in
      `hortiexpress-web/src/app/core/models/user-profile.model.ts` per
      [data-model.md](./data-model.md) "UserProfile".
- [ ] T004 [P] Create `PaymentMethod` enum, `PaymentDetails`, `OrderItem`, and `Order`
      in `hortiexpress-web/src/app/core/models/order.model.ts` per
      [data-model.md](./data-model.md).
- [ ] T005 [P] Create `CheckoutState` enum (`IDLE`, `PROCESSING`, `SUCCESS`, `ERROR`)
      in `hortiexpress-web/src/app/core/models/checkout-state.model.ts` per
      [data-model.md](./data-model.md) "CheckoutState".
- [ ] T006 Evolve `CartService` in
      `hortiexpress-web/src/app/core/services/cart.service.ts` and `.spec.ts`: add
      `removeItem(productId)`, `decrementItem(productId)` (removes line at quantity 0),
      `clear()`, plus computed `lines: Signal<CartLine[]>` (joins `ProductService`,
      skipping unknown productIds) and `totalPrice: Signal<number>`; existing
      `addItem`/`totalItemCount` behavior unchanged; spec covers all new
      methods/branches and regressions (100%) per
      [contracts/services.md](./contracts/services.md) "CartService" (depends on T002).
- [ ] T007 [P] Create `SearchService` and exported `normalizeText()` util in
      `hortiexpress-web/src/app/core/services/search.service.ts` + `.spec.ts`
      (term signal, `setTerm`, `clear`; NFD diacritic-stripping; 100%) per
      [contracts/services.md](./contracts/services.md) "SearchService".
- [ ] T008 [P] Create `ProfileService` in
      `hortiexpress-web/src/app/core/services/profile.service.ts` + `.spec.ts`
      (profile signal with plausible pt-BR mock defaults, `updateProfile`; 100%) per
      [contracts/services.md](./contracts/services.md) "ProfileService" (depends on T003).
- [ ] T009 Create `CheckoutService` in
      `hortiexpress-web/src/app/core/services/checkout.service.ts` + `.spec.ts`:
      `state`/`lastOrder` signals and `finalizePayment(details)` implementing
      IDLE|ERROR→PROCESSING→SUCCESS|ERROR with injectable ~1.2s delay, no-op while
      PROCESSING, immediate ERROR on empty cart, deterministic failure for card numbers
      ending `0000`, Order snapshot (id `ped-<timestamp>`, frozen prices, profile
      snapshot) + cart `clear()` on success, and `reset()`; spec uses fake timers and
      writable-signal mocks covering every transition (100%) per
      [contracts/services.md](./contracts/services.md) "CheckoutService" (depends on
      T004, T005, T006, T008).
- [ ] T010 [P] Create shared `FormField` wrapper (label input, conditional
      `role="alert"` error input, `<ng-content>` projection, corporate styling) in
      `hortiexpress-web/src/app/components/shared/form-field/` with
      `form-field.component.ts`, `.scss`, `.spec.ts` (100%) per
      [contracts/components.md](./contracts/components.md) "FormField".
- [ ] T011 Update `Navbar` in `hortiexpress-web/src/app/components/navbar/`
      (`.ts`, `.scss`, `.spec.ts`): editable search input with
      `searchValue` input + `searchChanged` output (raw value per keystroke,
      `aria-label="Buscar produtos"`), `RouterLink` navigation (logo → `/`, cart →
      `/carrinho`, account → `/perfil`), badge behavior untouched; spec covers
      emission, link targets, and badge regression (100%) per
      [contracts/components.md](./contracts/components.md) "Navbar" (note: feature-001
      e2e asserting the readonly search must be updated in T021).
- [ ] T012 Add wildcard route `{ path: '**', redirectTo: '' }` to
      `hortiexpress-web/src/app/app.routes.ts` (story routes are added per story);
      verify `npx jest` stays green.

**Checkpoint**: All services/models/shared pieces exist and are unit-tested at 100% —
user story implementation can now begin.

---

## Phase 3: User Story 1 - Manage the Shopping Cart (Priority: P1) 🎯 MVP

**Goal**: Dedicated `/carrinho` view with editable lines (photo, name, unit, unit
price, quantity +/−, remove, line subtotal), BRL order total, checkout CTA, and a
formal empty state (FR-011–FR-013).

**Independent Test**: Add two products on Home, open the cart, verify lines and total;
adjust quantities and watch total/badge; remove everything and verify empty state with
catalog link, hidden badge, and no checkout action.

### Implementation for User Story 1

- [ ] T013 [P] [US1] Create `CartLineItem` dumb component (`line` input;
      `increment`/`decrement`/`remove` outputs; photo, name, unit, BRL unit price,
      quantity between −/+ controls, line subtotal; remove control with
      `aria-label="Remover <name>"`) in
      `hortiexpress-web/src/app/components/cart-line-item/` with `.ts`, `.scss`,
      `.spec.ts` (100%) per [contracts/components.md](./contracts/components.md)
      "CartLineItem" (depends on T002).
- [ ] T014 [US1] Create `CartPage` smart component in
      `hortiexpress-web/src/app/pages/cart/` (`cart.page.ts`, `.scss`, `.spec.ts`):
      compose `Navbar` + content + `Footer`; render one `CartLineItem` per
      `lines()` wiring outputs to `CartService.addItem`/`decrementItem`/`removeItem`;
      BRL total; "Finalizar compra" → `routerLink="/checkout"`; empty state with
      "Voltar ao catálogo" link and no checkout CTA; spec covers populated/empty
      states and all handlers (100%) per
      [contracts/components.md](./contracts/components.md) "CartPage" (depends on
      T006, T011, T013).
- [ ] T015 [US1] Register lazy route `carrinho` →
      `loadComponent: () => import('./pages/cart/cart.page')` in
      `hortiexpress-web/src/app/app.routes.ts` (depends on T014).
- [ ] T016 [US1] Write Playwright e2e spec
      `hortiexpress-web/e2e/cart-management.spec.ts`: add 2 products → navbar cart →
      lines/total correct → +/− updates subtotal/total/badge → decrement at 1 removes
      line → remove all → empty state + hidden badge + no checkout button (Acceptance
      Scenarios 1–4 of US1).

**Checkpoint**: Cart journey fully functional and independently testable.

---

## Phase 4: User Story 2 - Finalize Payment and Receive Order Confirmation (Priority: P2)

**Goal**: `/checkout` with order summary, delivery info, Pix/card payment (dynamic card
validators), processing/erro/retry states, confirmation with order id, cart emptied;
empty-cart guard (FR-014–FR-017).

**Independent Test**: With items, open checkout, confirm via Pix → processing →
confirmation with order number, badge gone; card ending `0000` → error + successful
retry; direct `/checkout` access with empty cart → guard message only.

### Implementation for User Story 2

- [ ] T017 [US2] Create `CheckoutPage` smart component in
      `hortiexpress-web/src/app/pages/checkout/` (`checkout.page.ts`, `.scss`,
      `.spec.ts`): empty-cart guard (`lines()` empty && state ≠ SUCCESS → message +
      catalog link, no form); order summary from `lines()`/`totalPrice()`; delivery
      section from `profile()` + "Editar perfil" link; payment form
      (`NonNullableFormBuilder`): method radio PIX/CARTAO with card fields (number 16
      digits, holder, expiry MM/AA, CVV 3–4) required/validated only for CARTAO via
      dynamic validators; `FormField`-wrapped fields with pt-BR messages after
      `touched`; confirm → `finalizePayment`, disabled + "Processando pagamento…"
      while PROCESSING, ERROR with "Tentar novamente" (`role="alert"`), SUCCESS
      confirmation with `lastOrder().id` + total + "Voltar à loja" (reset + navigate
      `/`); spec mocks CheckoutService with writable signals covering guard, validator
      switching, all states, and submit paths (100%) per
      [contracts/components.md](./contracts/components.md) "CheckoutPage" (depends on
      T009, T010, T011).
- [ ] T018 [US2] Register lazy route `checkout` in
      `hortiexpress-web/src/app/app.routes.ts` (depends on T017).
- [ ] T019 [US2] Write Playwright e2e spec `hortiexpress-web/e2e/checkout.spec.ts`:
      happy path (add → cart → checkout → Pix → processing indicator → confirmation
      with `ped-` id → badge gone), card validation errors block submit, card `…0000`
      → error + retry succeeds, direct empty-cart access shows guard (Acceptance
      Scenarios 1–5 of US2).

**Checkpoint**: Purchase journey complete end-to-end (US1 + US2).

---

## Phase 5: User Story 3 - Search Products by Name (Priority: P3)

**Goal**: Live, accent/case-insensitive name search from the navbar composing with the
category filter; clearing restores; no matches → existing empty state (FR-018).

**Independent Test**: Type "limao" → only "Limão siciliano" shows; combine with a
category → intersection; clear → category view restored.

### Implementation for User Story 3

- [ ] T020 [US3] Update `HomePage` in `hortiexpress-web/src/app/pages/home/`
      (`home.page.ts`, `.spec.ts`): inject `SearchService`; bind Navbar
      `[searchValue]`/`(searchChanged)`; `visibleProducts` = category products
      filtered by `normalizeText(name).includes(normalizeText(term))` when term
      non-empty; `#site-shell`/PDF untouched; spec covers accent/case match, clearing,
      category∩term composition, and no-match empty state (100%) (depends on T007,
      T011).
- [ ] T021 [US3] Write Playwright e2e spec `hortiexpress-web/e2e/search.spec.ts`
      (Acceptance Scenarios 1–3 of US3) and update
      `hortiexpress-web/e2e/browse-catalog.spec.ts` to assert the search field is
      editable (replacing the feature-001 readonly assertion).

**Checkpoint**: Search live across the catalog without breaking filter or PDF flows.

---

## Phase 6: User Story 4 - Edit the Customer Profile (Priority: P4)

**Goal**: `/perfil` form pre-filled from the profile service, per-field validation,
save with confirmation; saved data feeds checkout delivery (FR-019–FR-020).

**Independent Test**: Edit name/e-mail, save, see confirmation; checkout shows updated
delivery data; invalid e-mail blocks save with a field message.

### Implementation for User Story 4

- [ ] T022 [US4] Create `ProfilePage` smart component in
      `hortiexpress-web/src/app/pages/profile/` (`profile.page.ts`, `.scss`,
      `.spec.ts`): `NonNullableFormBuilder` form (fullName required/min 3, email
      required/email, phone required/pattern, street required, city required, zipCode
      required/CEP pattern) initialized from `profile()`; `FormField`-wrapped fields
      with specific pt-BR messages after `touched`; submit valid →
      `updateProfile` + "Dados atualizados" feedback; invalid → `markAllAsTouched`,
      nothing saved; compose `Navbar` + `Footer`; spec covers initialization, each
      validator, valid/invalid submit, feedback (100%) per
      [contracts/components.md](./contracts/components.md) "ProfilePage" (depends on
      T008, T010, T011).
- [ ] T023 [US4] Register lazy route `perfil` in
      `hortiexpress-web/src/app/app.routes.ts` (depends on T022).
- [ ] T024 [US4] Write Playwright e2e spec `hortiexpress-web/e2e/profile.spec.ts`:
      pre-filled fields, edit + save + success feedback, updated data visible at
      checkout delivery section, invalid e-mail blocked with field error (Acceptance
      Scenarios 1–3 of US4).

**Checkpoint**: Profile editable and wired into checkout.

---

## Phase 7: User Story 5 - Formal, Professional Storefront (Priority: P5)

**Goal**: Sober corporate identity; icons only on functional controls; no emojis;
existing behavior intact (FR-022).

**Independent Test**: Visual review of all views finds zero emojis/decorative icons;
feature-001 flows and responsive e2e still pass.

### Implementation for User Story 5

- [ ] T025 [US5] Refresh design tokens in
      `hortiexpress-web/src/styles/_tokens.scss` (cool-neutral text palette, weights
      400/600, `--shadow-card`, radius 8–10px, brand green kept as single accent) and
      apply any global adjustments in `hortiexpress-web/src/styles.scss`.
- [ ] T026 [P] [US5] Formalize `Hero` in `hortiexpress-web/src/app/components/hero/`
      (remove truck icon from the tag — textual pill; sober button/typography
      styling) updating `.ts`, `.scss`, `.spec.ts`.
- [ ] T027 [P] [US5] Formalize `ProductGrid` ("Ver todos" as plain text link, no
      arrow icon) and `PromoStrip` (remove icon block, typographic layout) in
      `hortiexpress-web/src/app/components/product-grid/` and
      `hortiexpress-web/src/app/components/promo-strip/`, updating `.ts`, `.scss`,
      `.spec.ts` of each.
- [ ] T028 [P] [US5] Formalize `Footer` in
      `hortiexpress-web/src/app/components/footer/`: social icons → text links
      "Instagram · WhatsApp · Facebook" (keep aria-labels), update `.ts`, `.scss`,
      `.spec.ts`.
- [ ] T029 [US5] Replace the Navbar leaf icon with a typographic "H" monogram in
      `hortiexpress-web/src/app/components/navbar/` (`.ts`, `.scss`, `.spec.ts`) and
      prune `hortiexpress-web/src/app/core/icons.ts` to functional icons only
      (search, cart, user, plus/minus/trash, file-type-pdf), updating any spec/e2e
      referencing removed icons (depends on T026–T028 to know final icon usage).
- [ ] T030 [US5] Run the full e2e suite (`npx playwright test`) and fix any visual-pass
      breakage in `hortiexpress-web/e2e/*.spec.ts` without loosening behavioral
      asserts; `responsive.spec.ts` must pass unchanged.

**Checkpoint**: All five stories complete; identity formal across every view.

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Final coverage, build/run verification, documentation, full regression.

- [ ] T031 Run `npx jest --coverage` in `hortiexpress-web/` and close any gaps until
      100% statements/branches/functions/lines across all specs (Constitution II).
- [ ] T032 Run `npm run build` (production — initial bundle within 500 kB budget via
      lazy routes) and `npm start` in `hortiexpress-web/`, confirming both succeed
      (Constitution IV).
- [ ] T033 [P] Update `hortiexpress-web/README.md`: new routes (`/carrinho`, `/perfil`,
      `/checkout`), search behavior, simulated-payment contract (card ending `0000`
      fails deterministically), formal visual identity note (Constitution V).
- [ ] T034 Full regression: `npx playwright test` (all 9 specs — 4 new + 5
      feature-001 gates) green; verify SC-008–SC-014 manually per
      [quickstart.md](./quickstart.md) §2.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies.
- **Foundational (Phase 2)**: Depends on Setup — BLOCKS all user stories. Internal
  order: T002–T005 (models, parallel) → T006/T007/T008 (T006 after T002; T008 after
  T003) → T009 (after T004, T005, T006, T008); T010–T012 independent of services.
- **US1 (Phase 3)**: Foundational only.
- **US2 (Phase 4)**: Foundational only (independent of US1's page, though the e2e flows
  through the cart UI — run after US1 for the full-journey e2e).
- **US3 (Phase 5)**: Foundational only (T007 + T011); touches HomePage only.
- **US4 (Phase 6)**: Foundational only (T008 + T010 + T011).
- **US5 (Phase 7)**: After US1–US4 (styles final pages; prunes icons knowing all usage).
- **Polish (Phase 8)**: After everything.

### Parallel Opportunities

- T002–T005 (models) all parallel; T007, T008, T010 parallel after their model deps.
- T013 (CartLineItem) parallel with T010/T011 once T002 exists.
- US3 (T020–T021) and US4 (T022–T024) are independent of US1/US2 pages and of each
  other — can run as parallel work streams after Phase 2.
- T026, T027, T028 (visual pass) parallel; T029 after them.
- T031 and T033 parallel in Polish.

## Implementation Strategy

1. Phase 1–2 first (baseline + foundation — the bulk of new logic and tests).
2. US1 → validate (cart MVP demo).
3. US2 → validate (full purchase journey demo).
4. US3 + US4 (parallelizable) → validate each.
5. US5 visual pass → validate against regression suite.
6. Phase 8 gates → README → PR.

## Notes

- Commit after each task with a Conventional Commit message (Constitution I).
- Feature-001 e2e specs are gates: update asserts only when the UI change is the task's
  explicit purpose (T021 search field, T029/T030 icon removals) — never loosen
  behavioral expectations.
- Stop at any checkpoint to validate a story independently before proceeding.
