# Research: Histórico de Vendas no Perfil

## Decision: Mock data source

**Decision**: Generate the 60 sale records deterministically from the existing
`ProductService.products()` catalog (9 products), cycling through them with varying
quantities and dates, rather than inventing a disconnected dataset.

**Rationale**: Keeps mock data visually consistent with the rest of the storefront
(same product names/prices the user already sees in the catalog), and avoids
introducing a second, parallel "fake catalog."

**Alternatives considered**:
- Fully random/lorem-ipsum product names — rejected, breaks visual consistency with
  the rest of the app (spec Assumptions explicitly calls for catalog consistency).
- Fetching from a backend/JSON file — rejected, FR-005 explicitly scopes this to
  static/mock data with no backend integration.

## Decision: Where the mock data lives

**Decision**: New `SalesHistoryService` (`providedIn: 'root'`) under
`core/services/`, exposing a `Signal<SaleRecord[]>` with the 60 generated rows,
following the same smart-service/dumb-page pattern as `ProductService` and
`ProfileService`.

**Rationale**: Matches established architecture (signal-based root services); keeps
`ProfilePage` a thin consumer and makes the 60-row generation independently unit
testable.

**Alternatives considered**:
- Inlining the mock array directly in `ProfilePage` — rejected, harder to unit test in
  isolation and inconsistent with how `ProductService`/`ProfileService` are structured.

## Decision: Table rendering approach

**Decision**: Plain semantic `<table>` with `<thead>`/`<tbody>`, wrapped in a
horizontally scrollable container (`overflow-x: auto`) for narrow viewports — no
virtualization, pagination, sorting, or filtering in this version.

**Rationale**: 60 rows is small enough to render directly without virtualization;
spec Assumptions explicitly defer filters/sorting/pagination to future iterations.
A scrollable wrapper is the simplest way to satisfy FR-008 (mobile legibility) without
new dependencies.

**Alternatives considered**:
- Angular Material Table — rejected, introduces a new UI dependency the project does
  not currently use; plain HTML table is sufficient and consistent with the project's
  hand-rolled component style.
- Virtual scroll (CDK) — rejected as unnecessary complexity for a fixed 60-row mock
  list.

## Decision: Currency & date formatting

**Decision**: Reuse `CurrencyPipe` (`'BRL':'symbol':'1.2-2':'pt-BR'`) and `DatePipe`
(`'dd/MM/yyyy'`), exactly as already used in `checkout`/`cart` pages from feature 002.

**Rationale**: Consistency with FR-006/FR-007 and the rest of the app; both pipes are
already part of `@angular/common`, no new dependency.

**Alternatives considered**: None — this is the established project convention.

**Output**: All unknowns resolved; no NEEDS CLARIFICATION markers remain.
