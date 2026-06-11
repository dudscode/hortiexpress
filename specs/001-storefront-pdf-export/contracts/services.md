# Contracts: Core Services

**Feature**: [spec.md](../spec.md) | **Plan**: [plan.md](../plan.md) | **Data Model**: [data-model.md](../data-model.md)

This frontend-only application has no network API. Its "contracts" are the public,
injectable service interfaces that `HomePage` (and dumb components, via outputs routed
back to `HomePage`) depend on. Each service is `providedIn: 'root'`, exposes read state as
`Signal<T>` / `computed()`, and exposes mutations as plain methods.

## ProductService

```ts
@Injectable({ providedIn: 'root' })
export class ProductService {
  /** All products in the mock catalog (static, never mutated at runtime). */
  readonly products: Signal<Product[]>;

  /**
   * Products belonging to the given category id.
   * If categoryId is the default/"Todos" category id, returns all products.
   */
  productsByCategory(categoryId: string): Product[];
}
```

- **Pre-conditions**: none.
- **Post-conditions**: `products()` always returns the full static list (length per
  data-model.md "Mock Data Scope", ~8 items); `productsByCategory()` returns `[]` when no
  product matches `categoryId` (drives FR-004's "no products found" message — the message
  itself is rendered by `ProductGrid` when given an empty array, not by this service).
- **Errors**: none — pure synchronous read of static data.

## CategoryService

```ts
@Injectable({ providedIn: 'root' })
export class CategoryService {
  /** All categories in the mock data set (static). */
  readonly categories: Signal<Category[]>;

  /** The id of the category flagged isDefault: true ("Todos"). */
  readonly defaultCategoryId: Signal<string>;
}
```

- **Pre-conditions**: exactly one `Category` in the static data has `isDefault: true`
  (enforced by data-model.md validation rule and a unit test).
- **Post-conditions**: `defaultCategoryId()` is stable and matches that category's `id`,
  used by `HomePage` to initialize its `selectedCategoryId` signal (FR-003).
- **Errors**: none.

## CartService

```ts
@Injectable({ providedIn: 'root' })
export class CartService {
  /** Current cart line items. */
  readonly items: Signal<CartItem[]>;

  /** Sum of quantities across all items; 0 when the cart is empty. */
  readonly totalItemCount: Signal<number>;

  /**
   * Adds one unit of the given product to the cart.
   * If the product is already present, increments its quantity by 1;
   * otherwise appends a new CartItem with quantity 1.
   */
  addItem(productId: string): void;
}
```

- **Pre-conditions**: `productId` SHOULD correspond to an existing `Product.id` (not
  enforced at runtime — `ProductCard` only ever calls this with ids sourced from
  `ProductService`).
- **Post-conditions**: after `addItem(productId)`, `totalItemCount()` increases by exactly
  1 (FR-005, SC-004 — "no perceptible delay" is satisfied by the synchronous signal
  update); when `totalItemCount() === 0`, the `Navbar`'s cart badge renders nothing
  (FR-006).
- **Errors**: none — `addItem` is a synchronous, always-succeeding state update.

## PdfExportService

```ts
@Injectable({ providedIn: 'root' })
export class PdfExportService {
  /** Current export lifecycle state. */
  readonly state: Signal<PdfExportState>; // IDLE | EXPORTING | ERROR

  /**
   * Captures the element identified by `targetElementId` (the Site Shell root,
   * excluding the "Salvar em PDF" control) using html2canvas with full-document
   * dimensions, converts it into a paginated PDF via jsPDF, and triggers a
   * browser download.
   *
   * No-op (returns immediately) if `state() === 'EXPORTING'` — this is the
   * mechanism that satisfies FR-009's "prevent overlapping exports" requirement.
   */
  exportCurrentView(targetElementId: string): Promise<void>;
}
```

- **Pre-conditions**: `targetElementId` refers to an element present in the DOM that wraps
  the entire current Site Shell content for the active category, but excludes the "Salvar
  em PDF" button itself (per spdd analysis recommendation).
- **Post-conditions**:
  - On call while `state() === 'IDLE'` or `'ERROR'`: `state()` transitions to
    `'EXPORTING'` synchronously (button disables immediately — FR-009), then either:
    - Success: a PDF file download is triggered via the browser, and `state()` returns to
      `'IDLE'`.
    - Failure (any thrown/rejected error from `html2canvas`/`jspdf`): `state()`
      transitions to `'ERROR'`, and the calling component surfaces a retry-capable error
      message (FR-009).
  - On call while `state() === 'EXPORTING'`: no-op, `state()` unchanged (prevents
    overlapping exports — FR-009).
  - The captured content includes the full scrollable height of `targetElementId` (not
    just the viewport), satisfying FR-008/SC-006 and the mobile edge case.
- **Errors**: internal `html2canvas`/`jspdf` errors are caught and mapped to
  `state() === 'ERROR'`; no error is thrown to the caller (UI reads `state()` reactively).
