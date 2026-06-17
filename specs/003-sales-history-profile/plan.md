# Implementation Plan: Histórico de Vendas no Perfil

**Branch**: `003-sales-history-profile` | **Date**: 2026-06-16 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/003-sales-history-profile/spec.md`

## Summary

Add a read-only "Minhas vendas" section to the existing `ProfilePage`
(`hortiexpress-web/src/app/pages/profile/profile.page.ts`), rendered below the current
profile form, containing a table with a header row (produto, quantidade, preço
unitário, total, data) and exactly 60 mocked sale rows. Data is a static, in-memory
mock generated from the existing `ProductService` catalog — no backend, no new routes,
no persistence. Currency via `CurrencyPipe` (BRL) and date via `DatePipe` (pt-BR),
matching the conventions already used across feature 002.

## Technical Context

**Language/Version**: TypeScript 5.4 on Angular 17.3 (standalone components, signals —
existing workspace `hortiexpress-web/`, no NgModule).

**Primary Dependencies**: None new — reuses `@angular/common` (`CurrencyPipe`,
`DatePipe`) and the existing `ProductService` for product names/prices to build
believable mock sale rows.

**Storage**: N/A — the 60 sale rows are a static mock array generated once in a new
signal-based service, session-scoped like the rest of the app's in-memory state.

**Testing**: Jest via `jest-preset-angular` (100% global coverage threshold already
enforced); Playwright e2e — extend the existing `profile.spec.ts` (or add a focused
spec) to assert the section renders with header + 60 rows.

**Target Platform**: Modern evergreen browsers, responsive 360px–1440px (unchanged).

**Project Type**: Web — single frontend Angular application (extension of the
feature-001/002 codebase; no backend).

**Performance Goals**: Section adds no perceptible load time (SC-003 — static
in-memory array of 60 rows, no async fetch).

**Constraints**: 100% Jest coverage (Constitution II); `OnPush` strategy preserved on
`ProfilePage`; all currency via `CurrencyPipe` `'BRL':'symbol':'1.2-2':'pt-BR'`; dates
via `DatePipe` `'dd/MM/yyyy'`; no network calls; table must remain usable down to 320px
(horizontal scroll wrapper, consistent with existing responsive patterns).

**Scale/Scope**: 1 updated page (`ProfilePage`), 1 new service (`SalesHistoryService`)
producing 60 mocked `SaleRecord` entries, 1 new model file, 1 updated/extended e2e spec.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Notes |
|-----------|--------|-------|
| I. Semantic Branching & Commits | PASS | Branch `003-sales-history-profile` follows the repo's sequential spec-kit convention. Conventional Commit per completed task; no commits on `main`; PR at the end. |
| II. Test Coverage Discipline with Jest | PASS | New `SalesHistoryService` and the updated `ProfilePage` template/logic ship with Jest specs in the same task; the global 100% threshold in `jest.config.ts` gates completion. |
| III. End-to-End Verification via Playwright MCP | PASS | The new "Minhas vendas" table is a user-facing flow; extend `profile.spec.ts` to assert header + 60 rows render. Existing specs remain regression gates. |
| IV. Build & Run Verification Gate | PASS | Final phase re-runs `npm run build` and `npm start` before completion is declared. |
| V. Documentation as Part of Done | PASS | README gains a short note on the new "Minhas vendas" section in the profile page. |

No unresolved violations — Complexity Tracking is not needed.

## Project Structure

### Documentation (this feature)

```text
specs/003-sales-history-profile/
├── plan.md              # This file (/speckit-plan command output)
├── research.md          # Phase 0 output (/speckit-plan command)
├── data-model.md        # Phase 1 output (/speckit-plan command)
├── quickstart.md        # Phase 1 output (/speckit-plan command)
├── contracts/           # Phase 1 output (/speckit-plan command)
│   └── sales-history.md
└── tasks.md             # Phase 2 output (/speckit-tasks command - NOT created here)
```

### Source Code (repository root)

```text
hortiexpress-web/                        # Existing Angular 17 app — extended
├── src/
│   ├── app/
│   │   ├── pages/
│   │   │   └── profile/                 # UPDATED: + "Minhas vendas" section/table
│   │   │       ├── profile.page.ts
│   │   │       ├── profile.page.scss    # UPDATED: table styles, responsive scroll wrapper
│   │   │       └── profile.page.spec.ts # UPDATED: assert section + 60 rows
│   │   └── core/
│   │       ├── models/
│   │       │   └── sale-record.model.ts # NEW: SaleRecord interface
│   │       └── services/
│   │           ├── sales-history.service.ts      # NEW: generates 60 mocked SaleRecord[]
│   │           └── sales-history.service.spec.ts # NEW
├── e2e/
│   └── profile.spec.ts                  # UPDATED: assert "Minhas vendas" table behavior
└── (jest/playwright/angular config)     # Unchanged
```

**Structure Decision**: Same single-frontend layout as features 001/002 — this feature
extends `hortiexpress-web/` in place. No new routes or pages are introduced; the change
is additive within the existing `ProfilePage`, with new state isolated in a dedicated
`core/services/sales-history.service.ts` to keep the page component thin and the mock
data testable in isolation.

## Complexity Tracking

*No Constitution Check violations — this section is intentionally empty.*
