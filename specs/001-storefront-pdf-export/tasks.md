---

description: "Task list for HortiExpress Storefront with PDF Export"
---

# Tasks: HortiExpress Storefront with PDF Export

**Input**: Design documents from `/specs/001-storefront-pdf-export/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/), [quickstart.md](./quickstart.md)

**Tests**: Jest unit tests (100% coverage, Constitution Principle II) and Playwright e2e
tests (Constitution Principle III) are mandated by `.specify/memory/constitution.md` and
are therefore included for every component/service and user story.

**Organization**: Tasks are grouped by user story (US1–US4, per spec.md priorities P1–P4)
to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1–US4)
- All paths are relative to the repository root; the application lives in
  `hortiexpress-web/` per [plan.md](./plan.md) Project Structure.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Scaffold the Angular 17 workspace and base tooling.

- [X] T001 Create Angular 17 standalone workspace at `hortiexpress-web/` via
      `npx -p @angular/cli@17 ng new hortiexpress-web --standalone --routing --style=scss --skip-git`
      (per [quickstart.md](./quickstart.md) §1).
- [X] T002 Install runtime dependencies in `hortiexpress-web/`:
      `@tabler/icons-angular`, `html2canvas`, `jspdf`.
- [X] T003 [P] Replace Karma/Jasmine with Jest in `hortiexpress-web/`: install
      `jest`, `@types/jest`, `jest-preset-angular`; create `hortiexpress-web/jest.config.ts`
      and `hortiexpress-web/setup-jest.ts`; remove `karma.conf.js` and the `test`
      builder config from `hortiexpress-web/angular.json`'s Karma setup, and point the
      `test` script in `hortiexpress-web/package.json` to Jest (Constitution Principle
      II — Jest is the only permitted unit test framework).
- [X] T004 [P] Register `pt-BR` locale and provide `LOCALE_ID: 'pt-BR'` in
      `hortiexpress-web/src/app/app.config.ts` via `registerLocaleData(localePt)` from
      `@angular/common/locales/pt` (per [research.md](./research.md) §4).
- [X] T005 [P] Create global design tokens in `hortiexpress-web/src/styles/_tokens.scss`
      (`--font-sans`, `--color-text-primary/secondary/tertiary`, brand green `#3a9a2e`,
      spacing/radius tokens derived from `hortiexpress_web_v2.html`) and import it from
      `hortiexpress-web/src/styles.scss`.

**Checkpoint**: Workspace builds (`ng build`) and Jest runs (even with zero specs).

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Domain models, mock-data services, routing, and shared atoms used by every
user story.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [X] T006 [P] Create `Product` model and `ProductBadge` enum in
      `hortiexpress-web/src/app/core/models/product.model.ts` per
      [data-model.md](./data-model.md) "Product" / "ProductBadge".
- [X] T007 [P] Create `Category` model in
      `hortiexpress-web/src/app/core/models/category.model.ts` per
      [data-model.md](./data-model.md) "Category".
- [X] T008 [P] Create `CartItem` and `Cart` models in
      `hortiexpress-web/src/app/core/models/cart-item.model.ts` per
      [data-model.md](./data-model.md) "CartItem" / "Cart".
- [X] T009 [P] Create `ProductService` with ~8 static mock `Product` records spanning
      the 7 categories in `hortiexpress-web/src/app/core/services/product.service.ts`,
      exposing `products: Signal<Product[]>` and `productsByCategory(categoryId)`, plus
      `hortiexpress-web/src/app/core/services/product.service.spec.ts` (100% coverage)
      per [contracts/services.md](./contracts/services.md) "ProductService".
- [X] T010 [P] Create `CategoryService` with the 7 static `Category` records (`Todos`
      [isDefault: true], `Frutas`, `Legumes`, `Verduras`, `Ofertas`, `Laticínios`,
      `Padaria`) in `hortiexpress-web/src/app/core/services/category.service.ts`,
      exposing `categories: Signal<Category[]>` and `defaultCategoryId: Signal<string>`,
      plus `hortiexpress-web/src/app/core/services/category.service.spec.ts` (100%
      coverage, including the "exactly one isDefault" invariant) per
      [contracts/services.md](./contracts/services.md) "CategoryService".
- [X] T011 [P] Create `CartService` in
      `hortiexpress-web/src/app/core/services/cart.service.ts`, exposing
      `items: Signal<CartItem[]>`, `totalItemCount: Signal<number>` (computed), and
      `addItem(productId: string): void`, plus
      `hortiexpress-web/src/app/core/services/cart.service.spec.ts` (100% coverage,
      including increment-existing-item and zero-state cases) per
      [contracts/services.md](./contracts/services.md) "CartService".
- [X] T012 [P] Create shared `Badge` atom (`label`, `variant: 'oferta' | 'novidade'`
      inputs, `OnPush`) in `hortiexpress-web/src/app/components/shared/badge/` with
      `badge.component.ts`, `.scss`, and `.spec.ts` per
      [contracts/components.md](./contracts/components.md) "Badge".
- [X] T013 [P] Create shared `PriceTag` atom (`price`, `unit` inputs, internal
      `CurrencyPipe` with `'BRL':'symbol':'1.2-2':'pt-BR'`, `OnPush`) in
      `hortiexpress-web/src/app/components/shared/price-tag/` with
      `price-tag.component.ts`, `.scss`, and `.spec.ts` per
      [contracts/components.md](./contracts/components.md) "PriceTag".
- [X] T014 [P] Create shared `IconButton` atom (`icon`, `label`, `disabled` inputs,
      `pressed` output, `aria-label` bound to `label`, `OnPush`) using
      `@tabler/icons-angular` in
      `hortiexpress-web/src/app/components/shared/icon-button/` with
      `icon-button.component.ts`, `.scss`, and `.spec.ts` per
      [contracts/components.md](./contracts/components.md) "IconButton".
- [X] T015 Configure `hortiexpress-web/src/app/app.routes.ts` with a single `''` route
      to `HomePage` (created in Phase 3) and wire `provideRouter(routes)` in
      `hortiexpress-web/src/app/app.config.ts`; reduce
      `hortiexpress-web/src/app/app.component.ts`/`.html` to a `<router-outlet>` only.

**Checkpoint**: Models, mock-data services, shared atoms, and routing scaffold exist and
are unit-tested; user story implementation can now begin.

---

## Phase 3: User Story 1 - Browse the Storefront Catalog (Priority: P1) 🎯 MVP

**Goal**: A shopper opens the storefront and sees the brand header, promotional hero,
category navigation (default "Todos" active, non-interactive in this phase), a populated
product grid, the free-shipping promo strip, and the footer (FR-001, FR-002, FR-004).

**Independent Test**: Open the storefront and verify the brand header, hero, category
bar, "Destaques do dia" product grid (with name, image, unit, BRL price, and badges where
applicable), promo strip, and footer are all visible and populated.

### Implementation for User Story 1

- [X] T016 [P] [US1] Create `Navbar` component (logo, decorative search field, account
      icon, cart `IconButton` with hidden badge — `cartItemCount` input defaults
      unused/0 in this phase) in
      `hortiexpress-web/src/app/components/navbar/` with `navbar.component.ts`, `.scss`,
      `.spec.ts` per [contracts/components.md](./contracts/components.md) "Navbar".
- [X] T017 [P] [US1] Create `Hero` component (static promotional banner, delivery info,
      featured-item row, placeholder CTAs) in
      `hortiexpress-web/src/app/components/hero/` with `hero.component.ts`, `.scss`,
      `.spec.ts` per [contracts/components.md](./contracts/components.md) "Hero".
- [X] T018 [P] [US1] Create `CategoryTabs` component (`categories`, `selectedCategoryId`
      inputs; renders one tab per category with the active tab visually highlighted to
      match `selectedCategoryId`; `categorySelected` output defined but not yet wired by
      `HomePage` in this phase) in
      `hortiexpress-web/src/app/components/category-tabs/` with
      `category-tabs.component.ts`, `.scss`, `.spec.ts` per
      [contracts/components.md](./contracts/components.md) "CategoryTabs".
- [X] T019 [P] [US1] Create `ProductCard` component (`product` input; renders name,
      image, unit, `PriceTag`, and `Badge` only when
      `product().badge !== ProductBadge.NONE`; `addToCart` output defined but not yet
      wired by `ProductGrid` in this phase) in
      `hortiexpress-web/src/app/components/product-card/` with
      `product-card.component.ts`, `.scss`, `.spec.ts` per
      [contracts/components.md](./contracts/components.md) "ProductCard" (depends on
      T012, T013, T014).
- [X] T020 [US1] Create `ProductGrid` component (`products` input; renders a
      `ProductCard` per product; renders a "no products found" message when
      `products().length === 0` per FR-004; `addToCart` output defined but not yet wired
      in this phase) in `hortiexpress-web/src/app/components/product-grid/` with
      `product-grid.component.ts`, `.scss`, `.spec.ts` per
      [contracts/components.md](./contracts/components.md) "ProductGrid" (depends on
      T019).
- [X] T021 [P] [US1] Create `PromoStrip` component (static free-shipping promotion +
      coupon code) in `hortiexpress-web/src/app/components/promo-strip/` with
      `promo-strip.component.ts`, `.scss`, `.spec.ts` per
      [contracts/components.md](./contracts/components.md) "PromoStrip".
- [X] T022 [P] [US1] Create `Footer` component (static links and social icons) in
      `hortiexpress-web/src/app/components/footer/` with `footer.component.ts`, `.scss`,
      `.spec.ts` per [contracts/components.md](./contracts/components.md) "Footer".
- [X] T023 [US1] Create `HomePage` smart component in
      `hortiexpress-web/src/app/pages/home/` with `home.page.ts`, `.scss`,
      `.spec.ts`: inject `ProductService` and `CategoryService`; initialize
      `selectedCategoryId` from `CategoryService.defaultCategoryId()`; compute
      `visibleProducts` via `ProductService.productsByCategory(selectedCategoryId())`;
      compose `Navbar`, `Hero`, `CategoryTabs`, `ProductGrid`, `PromoStrip`, `Footer`
      inside a root element with `id="site-shell"` per
      [contracts/components.md](./contracts/components.md) "HomePage" (depends on
      T016–T022).
- [X] T024 [US1] Wire `HomePage` into `hortiexpress-web/src/app/app.routes.ts` `''`
      route (depends on T015, T023).
- [X] T025 [US1] Write Playwright e2e spec
      `hortiexpress-web/e2e/browse-catalog.spec.ts` asserting the navbar, hero, category
      bar, populated "Destaques do dia" grid (name, image, unit, BRL-formatted price,
      badges), promo strip, and footer are all visible on initial load (Acceptance
      Scenarios 1–2 of User Story 1).

**Checkpoint**: User Story 1 is fully functional and independently testable — the
storefront renders a complete, populated catalog.

---

## Phase 4: User Story 2 - Filter Products by Category (Priority: P2)

**Goal**: Selecting a category tab filters the product grid to that category, with
exactly one tab active, and shows a "no products found" message for empty categories
(FR-003, FR-004).

**Independent Test**: With the storefront loaded, select different category tabs one at
a time and verify the displayed product list updates to match the selected category, with
exactly one tab visually marked as active; selecting a category with no products shows the
"no products found" message.

### Implementation for User Story 2

- [X] T026 [US2] Update `CategoryTabs`
      (`hortiexpress-web/src/app/components/category-tabs/category-tabs.component.ts`
      and `.spec.ts`) to emit `categorySelected` with the clicked category's `id` on tab
      click.
- [X] T027 [US2] Update `HomePage`
      (`hortiexpress-web/src/app/pages/home/home.page.ts` and `.spec.ts`) to bind
      `CategoryTabs.categorySelected` to `onCategorySelected(categoryId)`, which sets
      `selectedCategoryId.set(categoryId)`, recomputing `visibleProducts` (depends on
      T023, T026).
- [X] T028 [US2] Write Playwright e2e spec
      `hortiexpress-web/e2e/category-filter.spec.ts` asserting: selecting a non-default
      category filters the grid to that category's products with exactly one active tab,
      and selecting a category with zero products shows the "no products found" message
      (Acceptance Scenarios 1–2 of User Story 2).

**Checkpoint**: User Stories 1 AND 2 both work independently — category filtering is live.

---

## Phase 5: User Story 3 - Add Products to Cart (Priority: P3)

**Goal**: Shoppers can add a product to the cart from its card, and the navbar cart
indicator updates immediately; the indicator is hidden when the cart is empty (FR-005,
FR-006).

**Independent Test**: From any category view, select the "add to cart" action on a
product card and verify the cart indicator's item count increases accordingly; with zero
items, no count indicator is shown.

### Implementation for User Story 3

- [X] T029 [US3] Update `ProductCard`
      (`hortiexpress-web/src/app/components/product-card/product-card.component.ts` and
      `.spec.ts`) to emit `addToCart` with `product().id` when its "Adicionar"
      `IconButton` is pressed (depends on T019).
- [X] T030 [US3] Update `ProductGrid`
      (`hortiexpress-web/src/app/components/product-grid/product-grid.component.ts` and
      `.spec.ts`) to re-emit each `ProductCard.addToCart` event via its own `addToCart`
      output (depends on T020, T029).
- [X] T031 [US3] Update `Navbar`
      (`hortiexpress-web/src/app/components/navbar/navbar.component.ts`,`.scss`, and
      `.spec.ts`) to render the cart badge with `cartItemCount()` only when
      `cartItemCount() > 0`, and hide it entirely otherwise (FR-006) (depends on T016).
- [X] T032 [US3] Update `HomePage`
      (`hortiexpress-web/src/app/pages/home/home.page.ts` and `.spec.ts`) to inject
      `CartService`, bind `Navbar.cartItemCount` to `CartService.totalItemCount()`, and
      bind `ProductGrid.addToCart` to `onAddToCart(productId)`, which calls
      `CartService.addItem(productId)` (depends on T023, T030, T031, T011).
- [X] T033 [US3] Write Playwright e2e spec
      `hortiexpress-web/e2e/add-to-cart.spec.ts` asserting: the cart badge is hidden on
      initial load (zero items), and clicking "Adicionar" on a product card increments
      the visible cart item count (Acceptance Scenarios 1–2 of User Story 3).

**Checkpoint**: User Stories 1, 2, AND 3 all work independently — add-to-cart updates the
cart indicator.

---

## Phase 6: User Story 4 - Save the Current Storefront View as a PDF (Priority: P4)

**Goal**: A "Salvar em PDF" action captures the full current storefront content
(including off-viewport content, for the active category) as a downloadable PDF, with
loading/error feedback and protection against overlapping exports (FR-007, FR-008,
FR-009).

**Independent Test**: With the storefront loaded (in any category/filter state), select
"Salvar em PDF" and verify a PDF document is produced and offered for download, visually
representing the page's current full content (including content below the fold), with a
loading indicator during export and an error+retry path on failure.

### Implementation for User Story 4

- [X] T034 [P] [US4] Create `PdfExportState` enum (`IDLE`, `EXPORTING`, `ERROR`) in
      `hortiexpress-web/src/app/core/models/pdf-export-state.model.ts` per
      [data-model.md](./data-model.md) "PdfExportState".
- [X] T035 [US4] Create `PdfExportService` in
      `hortiexpress-web/src/app/core/services/pdf-export.service.ts`, exposing
      `state: Signal<PdfExportState>` and
      `exportCurrentView(targetElementId: string): Promise<void>`, implementing the
      `html2canvas` (full-document height capture) + `jspdf` (paginated PDF, triggers
      download) flow described in [research.md](./research.md) §5, with state
      transitions `IDLE/ERROR → EXPORTING → IDLE | ERROR` and a no-op when already
      `EXPORTING` (FR-009); plus
      `hortiexpress-web/src/app/core/services/pdf-export.service.spec.ts` mocking
      `html2canvas`/`jspdf` to cover success, failure, and overlap-prevention paths
      (100% coverage) per [contracts/services.md](./contracts/services.md)
      "PdfExportService" (depends on T034).
- [X] T036 [US4] Update `HomePage`
      (`hortiexpress-web/src/app/pages/home/home.page.ts`, `.scss`, and `.spec.ts`) to:
      inject `PdfExportService`; add a "Salvar em PDF" `IconButton` (outside the
      `id="site-shell"` element) bound to `disabled = pdfExportState() === 'EXPORTING'`
      and `pressed -> onSavePdf()`, where `onSavePdf()` calls
      `pdfExportService.exportCurrentView('site-shell')`; render a loading indicator when
      `pdfExportState() === 'EXPORTING'`; render an error message with a retry control
      (re-invoking `onSavePdf()`) when `pdfExportState() === 'ERROR'` (FR-009) (depends
      on T023, T035).
- [X] T037 [US4] Write Playwright e2e spec
      `hortiexpress-web/e2e/save-as-pdf.spec.ts` asserting: clicking "Salvar em PDF"
      shows a loading indicator, triggers a PDF download containing the full page content
      (including content below the fold/at a narrow 360px viewport), and the button is
      disabled while the export is in progress (Acceptance Scenarios 1–3 of User Story 4
      and the mobile/full-page edge case).

**Checkpoint**: All four user stories are independently functional — "Salvar em PDF" is
live across all category/filter states.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Final coverage, build/run verification, documentation, and responsive QA
across all user stories.

- [X] T038 [P] Run `npx jest --coverage` in `hortiexpress-web/` and address any gaps
      until 100% statement/branch/function/line coverage is reached across all specs
      from T006–T037 (Constitution Principle II).
- [X] T039 Run `npm run build` (production) and `npm start` in `hortiexpress-web/` and
      confirm both complete without errors (Constitution Principle IV; per
      [quickstart.md](./quickstart.md) §7).
- [X] T040 [P] Update `hortiexpress-web/README.md` (or repository-root `README.md`, per
      final structure) with setup steps, npm scripts (`start`, `build`, `test`, e2e),
      architecture overview (smart/dumb split, signal-based services), and the "Salvar em
      PDF" feature description (Constitution Principle V).
- [X] T041 Perform manual/Playwright responsive verification at 360px, 640px, 768px, and
      1440px widths per [quickstart.md](./quickstart.md) §9, confirming no overlapping or
      cut-off content, navbar search hidden below 640px, footer/promo strip stacked below
      640px, and hero stacked below 768px (FR-010, SC-007).

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately.
- **Foundational (Phase 2)**: Depends on Setup completion — BLOCKS all user stories.
- **User Story 1 (Phase 3)**: Depends on Foundational completion. No dependency on other
  stories.
- **User Story 2 (Phase 4)**: Depends on Foundational completion and on `HomePage` /
  `CategoryTabs` existing from User Story 1 (T023, T026 modify files created in Phase 3).
- **User Story 3 (Phase 5)**: Depends on Foundational completion and on `HomePage` /
  `ProductCard` / `ProductGrid` / `Navbar` existing from User Story 1 (modifies files
  created in Phase 3); independent of User Story 2.
- **User Story 4 (Phase 6)**: Depends on Foundational completion and on `HomePage`
  existing from User Story 1 (modifies the file created in Phase 3, adds the
  `id="site-shell"` wrapper introduced in T023); independent of User Stories 2 and 3.
- **Polish (Phase 7)**: Depends on all desired user stories being complete.

### User Story Dependencies

- **User Story 1 (P1)**: Foundational only.
- **User Story 2 (P2)**: Foundational + User Story 1's `HomePage`/`CategoryTabs` files
  exist (extends them); independently testable once extended.
- **User Story 3 (P3)**: Foundational + User Story 1's `HomePage`/`ProductCard`/
  `ProductGrid`/`Navbar` files exist (extends them); independently testable once
  extended.
- **User Story 4 (P4)**: Foundational + User Story 1's `HomePage` file exists (extends
  it); independently testable once extended.

### Within Each User Story

- Models/enums before services.
- Services before components that consume them.
- Dumb (presentational) components before the smart `HomePage` that composes them.
- Implementation before the e2e spec for that story.

### Parallel Opportunities

- T003, T004, T005 (Setup) can run in parallel.
- T006–T014 (Foundational models, services, shared atoms) can all run in parallel —
  different files, no cross-dependencies.
- T016, T017, T018, T019, T021, T022 (User Story 1 dumb components) can run in parallel;
  T020 depends on T019, and T023 depends on all of T016–T022.
- T034 (User Story 4 enum) can run in parallel with other phases once Foundational is
  done, but T035/T036 depend on it and on T023.
- T038 and T040 (Polish) can run in parallel.

---

## Parallel Example: Foundational Phase

```bash
# Launch all foundational models/services/atoms together:
Task: "Create Product model and ProductBadge enum in hortiexpress-web/src/app/core/models/product.model.ts"
Task: "Create Category model in hortiexpress-web/src/app/core/models/category.model.ts"
Task: "Create CartItem and Cart models in hortiexpress-web/src/app/core/models/cart-item.model.ts"
Task: "Create ProductService with mock data in hortiexpress-web/src/app/core/services/product.service.ts"
Task: "Create CategoryService with mock data in hortiexpress-web/src/app/core/services/category.service.ts"
Task: "Create CartService in hortiexpress-web/src/app/core/services/cart.service.ts"
Task: "Create shared Badge atom in hortiexpress-web/src/app/components/shared/badge/"
Task: "Create shared PriceTag atom in hortiexpress-web/src/app/components/shared/price-tag/"
Task: "Create shared IconButton atom in hortiexpress-web/src/app/components/shared/icon-button/"
```

## Parallel Example: User Story 1

```bash
# Launch independent dumb components for User Story 1 together:
Task: "Create Navbar component in hortiexpress-web/src/app/components/navbar/"
Task: "Create Hero component in hortiexpress-web/src/app/components/hero/"
Task: "Create CategoryTabs component in hortiexpress-web/src/app/components/category-tabs/"
Task: "Create ProductCard component in hortiexpress-web/src/app/components/product-card/"
Task: "Create PromoStrip component in hortiexpress-web/src/app/components/promo-strip/"
Task: "Create Footer component in hortiexpress-web/src/app/components/footer/"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup.
2. Complete Phase 2: Foundational (CRITICAL — blocks all stories).
3. Complete Phase 3: User Story 1.
4. **STOP and VALIDATE**: Run T025's e2e spec and confirm the storefront renders fully.
5. Demo the read-only storefront if ready.

### Incremental Delivery

1. Setup + Foundational → foundation ready.
2. User Story 1 → validate independently → demo (MVP: browsable catalog).
3. User Story 2 → validate independently → demo (category filtering).
4. User Story 3 → validate independently → demo (cart indicator).
5. User Story 4 → validate independently → demo ("Salvar em PDF").
6. Phase 7 → coverage, build/run verification, README, responsive QA → feature done
   (Constitution Quality Gates).

---

## Notes

- [P] tasks = different files, no dependencies.
- [Story] label maps task to specific user story for traceability.
- Each user story phase extends `HomePage` incrementally without breaking the previous
  story's behavior (additive bindings/outputs only).
- Commit after each task with a Conventional Commit message (Constitution Principle I).
- Stop at any checkpoint to validate a story independently before proceeding.
