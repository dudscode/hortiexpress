# Quickstart: HortiExpress Storefront with PDF Export

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md)

This guide covers initial setup, development workflow, and verification commands for the
`hortiexpress-web/` Angular 17 application once scaffolded by `/speckit-tasks` +
implementation tasks.

## Prerequisites

- Node.js 18.19+ or 20.9+ (Angular 17 requirement)
- npm 10+

## 1. Create the Angular Workspace

```bash
npx -p @angular/cli@17 ng new hortiexpress-web --standalone --routing --style=scss --skip-git
cd hortiexpress-web
```

## 2. Install Additional Dependencies

```bash
npm install @tabler/icons-angular html2canvas jspdf
npm install -D jest @types/jest jest-preset-angular
```

Configure `jest-preset-angular` per its documentation (`jest.config.ts`,
`setup-jest.ts`), and remove the default Karma/Jasmine setup (`karma.conf.js`,
`*.spec.ts` test runner config in `angular.json` test target) — Jest is the **only**
permitted unit test framework (Constitution Principle II).

## 3. Register pt-BR Locale

In `src/app/app.config.ts`:

```ts
import { registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
import { LOCALE_ID } from '@angular/core';

registerLocaleData(localePt);

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    { provide: LOCALE_ID, useValue: 'pt-BR' },
    // ...
  ],
};
```

## 4. Development Server

```bash
npm start
# ng serve — open http://localhost:4200
```

Verify manually:
- Storefront loads with navbar, hero, category tabs, product grid, promo strip, footer
  (User Story 1).
- Selecting a category tab filters the grid and highlights exactly one tab (User Story 2).
- "Adicionar" on a product card increments the cart badge in the navbar; the badge is
  hidden when the cart is empty (User Story 3).
- "Salvar em PDF" shows a loading state, then downloads a PDF containing the full current
  catalog view, including content below the fold (User Story 4).

## 5. Unit Tests (Jest)

```bash
npm test
# or: npx jest --coverage
```

100% statement/branch/function/line coverage is required (Constitution Principle II)
before any task is considered complete.

## 6. End-to-End Tests (Playwright MCP)

E2E specs live in `e2e/` and cover the four user stories:
- `e2e/browse-catalog.spec.ts`
- `e2e/category-filter.spec.ts`
- `e2e/add-to-cart.spec.ts`
- `e2e/save-as-pdf.spec.ts` (asserts a PDF download is triggered after clicking "Salvar em
  PDF", including with the page scrolled / on a narrow viewport)

Run via the Playwright MCP tooling configured for this project.

## 7. Production Build & Run Verification

Before declaring the feature done (Constitution Principle IV):

```bash
npm run build   # ng build --configuration production
npm start       # ng serve, confirm the app boots without errors
```

Both commands MUST complete without errors.

## 8. Documentation

After implementation, update `README.md` (at the repository root or within
`hortiexpress-web/`, per the chosen project structure) with: setup steps, available npm
scripts (`start`, `build`, `test`, e2e command), an architecture overview (smart/dumb
component split, signal-based services), and a description of the "Salvar em PDF"
feature (Constitution Principle V).

## 9. Responsive Verification

Manually verify (or via Playwright viewport sizing) at 360px, 640px, 768px, and 1440px
widths: no overlapping or cut-off content, navbar search hidden below 640px, footer/promo
strip stack below 640px, hero stacks below 768px (FR-010, SC-007).
