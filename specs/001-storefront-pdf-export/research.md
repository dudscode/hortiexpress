# Phase 0 Research: HortiExpress Storefront with PDF Export

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md)

All technology choices below were already narrowed during the SPDD analysis phase
(`spdd/analysis/GGQPA-XXX-202606101200-[Analysis]-hortiexpress-storefront-angular17.md` and
`spdd/analysis/GGQPA-XXX-202606101230-[Analysis]-botao-salvar-pdf-print-tela.md`). This
document consolidates and confirms those decisions; there are no outstanding
`NEEDS CLARIFICATION` items from the Technical Context.

## 1. Application Architecture

**Decision**: Angular 17 standalone components (`bootstrapApplication`, no `NgModule`),
with strict smart/dumb separation: a single `HomePage` (smart) holds state via injected
services and signals; all other components (`Navbar`, `Hero`, `CategoryTabs`,
`ProductGrid`, `ProductCard`, `PromoStrip`, `Footer`, `Badge`, `PriceTag`, `IconButton`)
are dumb — they receive data via `input()` and emit events via `output()`, with
`ChangeDetectionStrategy.OnPush`.

**Rationale**: Matches the explicit requirement ("smart (pages) e dumb components...
pensando em reaproveitamento"), aligns with Angular 17's recommended standalone-first
direction, and keeps components easily unit-testable in isolation (Constitution
Principle II).

**Alternatives considered**: NgModule-based architecture — rejected as legacy/unnecessary
overhead for a project of this scope and contrary to Angular 17's direction.

## 2. State Management

**Decision**: Angular Signals (`signal()`, `computed()`) inside `ProductService`,
`CategoryService`, and `CartService` (all `providedIn: 'root'`), consumed via `inject()`
in `HomePage` and exposed to dumb components as plain `input()` values.

**Rationale**: Signals are now the idiomatic Angular 17 reactive primitive, require no
extra dependency, integrate cleanly with `OnPush` change detection, and are simple to
unit test (read signal values directly — no async `TestBed` subscriptions needed).

**Alternatives considered**: NgRx — rejected as excessive for a single-page storefront
with no cross-cutting/global async state; RxJS `BehaviorSubject` services — rejected in
favor of signals per current Angular guidance, avoiding subscription-management
boilerplate and associated memory-leak risks.

## 3. Icon Library

**Decision**: `@tabler/icons-angular`, providing standalone Angular icon components that
correspond 1:1 with the mockup's `ti ti-*` CSS-font icon classes (search, cart, user,
category icons, social icons, chevrons, etc.).

**Rationale**: The mockup already uses Tabler Icons via CDN font classes
(`<i class="ti ti-shopping-cart">`); the official Angular package preserves the exact same
visual icon set while avoiding a runtime CDN dependency and font-based icon rendering
(better for PDF capture fidelity, see §5).

**Alternatives considered**: Angular Material icons (`mat-icon` + Material Symbols) —
rejected because the icon set/shapes would not match the mockup design 1:1, requiring
icon-by-icon visual remapping; keeping the CDN `<link>` font — rejected because external
CDN fonts can fail to render in `html2canvas` snapshots (cross-origin/font-loading
timing), risking incomplete PDF output (FR-008).

## 4. Localization & Currency Formatting

**Decision**: Register `pt-BR` locale data via `registerLocaleData(localePt)` from
`@angular/common/locales/pt` in `app.config.ts`, and format all prices with Angular's
built-in `CurrencyPipe` as `{{ price | currency:'BRL':'symbol':'1.2-2':'pt-BR' }}`,
producing strings like "R$ 8,90".

**Rationale**: `CurrencyPipe` with an explicit locale ID is the standard, dependency-free
Angular mechanism for this; explicitly passing `'pt-BR'` to the pipe (rather than relying
solely on `LOCALE_ID`) keeps formatting correct/testable regardless of the host browser's
default locale (supports SC-003: 100% of products display correct BRL formatting).

**Alternatives considered**: Manual string formatting / `Intl.NumberFormat` wrapper utility
— rejected as redundant given `CurrencyPipe` already covers this requirement natively.

## 5. "Salvar em PDF" Export Mechanism

**Decision**: Client-side DOM-to-PDF capture using `html2canvas` (renders the target DOM
subtree to an off-screen `<canvas>`, including content currently outside the viewport) +
`jspdf` (wraps the resulting canvas image into a downloadable, paginated PDF document).
Implemented as `PdfExportService.exportCurrentView()`:
1. Set a `pdfExportState` signal to `'exporting'` (drives a loading indicator and disables
   the "Salvar em PDF" button — satisfies FR-009's overlap-prevention requirement).
2. Capture the root layout container (the full Site Shell: navbar, hero, category tabs,
   product grid for the *currently selected category*, promo strip, footer) — excluding
   the "Salvar em PDF" button/control itself — using `html2canvas` with
   `{ scrollY: 0, windowHeight: document.documentElement.scrollHeight }` to force
   full-document capture regardless of current scroll position or viewport size (FR-008,
   addresses the mobile/small-screen edge case).
3. Slice the resulting canvas into one or more A4-proportioned pages and add them to a
   `jsPDF` document, then trigger `doc.save('hortiexpress-storefront.pdf')`.
4. On success, set state to `'idle'`; on any thrown error, set state to `'error'`, surface
   a retry-capable error message (FR-009), then allow `'idle'` on retry.

**Rationale**: Both libraries are pure client-side, framework-agnostic, lightweight, and
together are the de-facto standard approach for "save current page as PDF" in SPAs without
a backend rendering service — appropriate given Storage = N/A and no backend exists.
Capturing the full scrollable height (not just `window.innerHeight`) directly satisfies
FR-008/SC-006 (full catalog content in the PDF) and the mobile edge case in spec.md.

**Alternatives considered**: Browser-native `window.print()` with print-specific CSS —
rejected because it produces an OS print dialog rather than a directly downloadable file,
gives less control over what's included/excluded (e.g., excluding just the export button
is awkward with print media queries), and behaves inconsistently across browsers for
"save as PDF" UX; a server-side rendering service (e.g., Puppeteer) — rejected as it would
require introducing a backend, which is out of scope (Storage = N/A, single frontend
project).

## 6. Testing Stack

**Decision**: Jest via `jest-preset-angular` for all unit tests (components, services,
`PdfExportService`, with `html2canvas`/`jspdf` mocked at the module boundary in unit
tests), and Playwright (via Playwright MCP) for e2e specs covering the four user stories,
including a "Salvar em PDF" e2e test that asserts a download event occurs.

**Rationale**: Directly mandated by Constitution Principles II (Jest, 100% coverage,
no other unit framework) and III (Playwright MCP for user-facing flows). Mocking
`html2canvas`/`jspdf` in unit tests keeps them fast/deterministic while the Playwright e2e
test exercises the real browser download behavior.

**Alternatives considered**: Karma/Jasmine (Angular CLI default) — rejected; explicitly
forbidden by the constitution in favor of Jest exclusively.

## 7. Styling & Design Tokens

**Decision**: SCSS per component, mirroring the mockup's existing class names and visual
design, plus a shared `_tokens.scss` defining CSS custom properties already implied by the
mockup (`--font-sans`, `--color-text-primary/secondary/tertiary`, brand green `#3a9a2e`,
spacing/radius tokens), imported globally via `styles.scss`.

**Rationale**: Preserves the approved visual design from `hortiexpress_web_v2.html` while
enabling consistent theming and easy reuse across dumb components; SCSS is natively
supported by Angular CLI with zero extra configuration.

**Alternatives considered**: Tailwind CSS / CSS-in-JS — rejected as unnecessary additional
tooling for a project whose visual design is already fully specified by the existing
mockup's CSS.

## 8. Responsive Breakpoints

**Decision**: Reuse the mockup's existing breakpoints — `max-width: 768px` (hero stacks to
single column) and `max-width: 640px` (navbar search hidden, footer and promo strip stack
vertically) — implemented as SCSS media queries within each affected component's
stylesheet, satisfying FR-010/SC-007 (360px–1440px, no overlap/cut-off).

**Rationale**: These breakpoints are already validated against the approved mockup design;
reusing them avoids introducing new, unverified breakpoints.

**Alternatives considered**: Angular CDK `BreakpointObserver` for JS-driven responsive
logic — rejected as unnecessary; all responsive changes in the mockup are purely
CSS/layout-driven (no conditional component rendering based on screen size).
